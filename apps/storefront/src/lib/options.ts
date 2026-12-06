import prisma from '@/lib/prisma'
import { Prisma } from '@prisma/client'

export type ProductOptionChoice = {
   label: string
   extraPrice: number
}

export type ProductMetadata = {
   spiceLevels?: string[]
   portions?: ProductOptionChoice[]
   variants?: ProductOptionChoice[]
   allowToppings?: boolean
}

export type ItemOptionInput = {
   spiceLevel?: string | null
   portion?: string | null
   variant?: string | null
   toppingIds?: string[] | null
   note?: string | null
}

export type ResolvedTopping = {
   id: string
   name: string
   price: number
}

export type ResolvedItemOptionsSnapshot = {
   spiceLevel?: string
   portion?: string
   variant?: string
   toppings: ResolvedTopping[]
   unitExtra: number
   note?: string
}

export function buildOptionKey(input: {
   spiceLevel?: string | null
   portion?: string | null
   variant?: string | null
   toppingIds?: string[] | null
}): string {
   const s = (input.spiceLevel ?? '').trim()
   const p = (input.portion ?? '').trim()
   const v = (input.variant ?? '').trim()
   const t = Array.from(
      new Set((input.toppingIds ?? []).map((id) => id.trim()).filter(Boolean))
   )
      .sort()
      .join(',')

   return `s=${s}|p=${p}|v=${v}|t=${t}`
}

export async function resolveItemOptions(
   productId: string,
   input: ItemOptionInput
) {
   const product = await prisma.product.findUnique({
      where: { id: productId },
   })

   if (!product) {
      return null
   }

   const meta = (product.metadata ?? {}) as ProductMetadata
   let unitExtra = 0

   let spiceLevel: string | undefined
   if (input.spiceLevel && typeof input.spiceLevel === 'string') {
      const trimmed = input.spiceLevel.trim()
      if (trimmed) {
         if (
            Array.isArray(meta.spiceLevels) &&
            meta.spiceLevels.length > 0
         ) {
            if (meta.spiceLevels.includes(trimmed)) {
               spiceLevel = trimmed
            }
         } else {
            spiceLevel = trimmed
         }
      }
   }

   let portion: string | undefined
   if (input.portion && typeof input.portion === 'string') {
      const trimmed = input.portion.trim()
      if (trimmed && Array.isArray(meta.portions)) {
         const found = meta.portions.find((p) => p.label === trimmed)
         if (found) {
            portion = found.label
            unitExtra += Number(found.extraPrice) || 0
         }
      }
   }

   let variant: string | undefined
   if (input.variant && typeof input.variant === 'string') {
      const trimmed = input.variant.trim()
      if (trimmed && Array.isArray(meta.variants)) {
         const found = meta.variants.find((v) => v.label === trimmed)
         if (found) {
            variant = found.label
            unitExtra += Number(found.extraPrice) || 0
         }
      }
   }

   let resolvedToppings: ResolvedTopping[] = []
   const rawToppingIds = Array.isArray(input.toppingIds)
      ? Array.from(
           new Set(
              input.toppingIds
                 .filter((id): id is string => typeof id === 'string')
                 .map((id) => id.trim())
                 .filter(Boolean)
           )
        )
      : []

   if (rawToppingIds.length > 0 && meta.allowToppings !== false) {
      const dbToppings = await prisma.topping.findMany({
         where: {
            id: { in: rawToppingIds },
            isAvailable: true,
         },
         orderBy: { price: 'asc' },
      })

      resolvedToppings = dbToppings.map((t) => ({
         id: t.id,
         name: t.name,
         price: t.price,
      }))

      for (const t of resolvedToppings) {
         unitExtra += t.price
      }
   }

   const note =
      typeof input.note === 'string' && input.note.trim().length > 0
         ? input.note.trim().slice(0, 200)
         : undefined

   const optionKey = buildOptionKey({
      spiceLevel,
      portion,
      variant,
      toppingIds: resolvedToppings.map((t) => t.id),
   })

   const options: ResolvedItemOptionsSnapshot = {
      ...(spiceLevel ? { spiceLevel } : {}),
      ...(portion ? { portion } : {}),
      ...(variant ? { variant } : {}),
      toppings: resolvedToppings,
      unitExtra,
      ...(note ? { note } : {}),
   }

   return {
      product,
      optionKey,
      unitExtra,
      options: options as unknown as Prisma.InputJsonValue,
   }
}

export type GuestCartItemInput = {
   productId: string
   count: number
   spiceLevel?: string | null
   portion?: string | null
   variant?: string | null
   toppingIds?: string[] | null
   note?: string | null
   options?: {
      spiceLevel?: string | null
      portion?: string | null
      variant?: string | null
      toppings?: Array<{ id?: string }> | null
      note?: string | null
   } | null
}

export async function mergeGuestCart(
   userId: string,
   items: GuestCartItemInput[] | undefined | null
) {
   await prisma.cart.upsert({
      where: { userId },
      create: { userId },
      update: {},
   })

   if (!Array.isArray(items) || items.length === 0) {
      return
   }

   for (const item of items) {
      if (!item?.productId || typeof item.count !== 'number' || item.count < 1) {
         continue
      }

      const toppingIds =
         item.toppingIds ??
         item.options?.toppings
            ?.map((t) => t.id)
            .filter((id): id is string => Boolean(id)) ??
         []

      const resolved = await resolveItemOptions(item.productId, {
         spiceLevel: item.spiceLevel ?? item.options?.spiceLevel,
         portion: item.portion ?? item.options?.portion,
         variant: item.variant ?? item.options?.variant,
         toppingIds,
         note: item.note ?? item.options?.note,
      })

      if (!resolved) {
         continue
      }

      await prisma.cartItem.upsert({
         where: {
            UniqueCartItem: {
               cartId: userId,
               productId: item.productId,
               optionKey: resolved.optionKey,
            },
         },
         update: {
            count: { increment: Math.floor(item.count) },
            unitExtra: resolved.unitExtra,
            options: resolved.options,
         },
         create: {
            cartId: userId,
            productId: item.productId,
            count: Math.floor(item.count),
            optionKey: resolved.optionKey,
            unitExtra: resolved.unitExtra,
            options: resolved.options,
         },
      })
   }
}
