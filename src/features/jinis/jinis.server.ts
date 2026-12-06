import { prisma } from '#/db'
import type { JinisWhereInput } from '#/generated/prisma/models/Jinis'
import { refreshDailyCalculationsForDates } from '#/features/dailycalculation/dailycalculation.server'
import {
  canonicalizeCalendarDate,
  canonicalizeOptionalCalendarDate,
  dayEnd,
  dayStart,
} from '#/lib/calendar-date'
import {
  LINK_OPTIONS_LIMIT,
  paginationArgs,
} from '#/lib/pagination'
import { buildLinkOptionsSearchWhere, withActiveLinkOptionsFilter } from '#/lib/link-options-search'
import { aggregateDecimal } from '#/features/jinis/jinis.utils'

import type {
  CreateJinisInput,
  JinisIdInput,
  ListJinisInput,
  SettleJinisInput,
  UpdateJinisInput,
} from './jinis.types'

const jinisListSelect = {
  id: true,
  slNo: true,
  name: true,
  fatherName: true,
  phoneNo: true,
  credit: true,
  address: true,
  type: true,
  goldWeight: true,
  silverWeight: true,
  goldDetails: true,
  silverDetails: true,
  date: true,
  active: true,
  settledAt: true,
} as const

type DecimalLike = { toFixed(digits: number): string }

function serializeWeight(value: DecimalLike | null | undefined) {
  if (value == null) return null
  return value.toFixed(3)
}

function serializeJinis<
  T extends {
    goldWeight: DecimalLike | null
    silverWeight: DecimalLike | null
  },
>(record: T) {
  return {
    ...record,
    goldWeight: serializeWeight(record.goldWeight),
    silverWeight: serializeWeight(record.silverWeight),
  }
}

async function buildJinisWhereFilters(data: ListJinisInput) {
  const filters: JinisWhereInput[] = []

  if (data.active !== undefined) {
    filters.push({ active: data.active })
  }

  if (data.slNo) {
    const trimmed = data.slNo.trim()
    const asNumber = Number(trimmed)
    if (Number.isInteger(asNumber) && String(asNumber) === trimmed) {
      filters.push({ slNo: asNumber })
    } else {
      const matches = await prisma.$queryRaw<{ id: string }[]>`
        SELECT id FROM "Jinis"
        WHERE CAST("slNo" AS TEXT) ILIKE ${`%${trimmed}%`}
      `
      filters.push(
        matches.length > 0
          ? { id: { in: matches.map((row) => row.id) } }
          : { id: '__none__' },
      )
    }
  }

  if (data.name) {
    filters.push({
      name: { contains: data.name, mode: 'insensitive' },
    })
  }

  if (data.fatherName) {
    filters.push({
      fatherName: { contains: data.fatherName, mode: 'insensitive' },
    })
  }

  if (data.phoneNo) {
    filters.push({
      phoneNo: { contains: data.phoneNo, mode: 'insensitive' },
    })
  }

  if (data.type) {
    filters.push({ type: data.type })
  }

  if (data.creditMin !== undefined || data.creditMax !== undefined) {
    filters.push({
      credit: {
        ...(data.creditMin !== undefined ? { gte: data.creditMin } : {}),
        ...(data.creditMax !== undefined ? { lte: data.creditMax } : {}),
      },
    })
  }

  if (data.date) {
    filters.push({
      date: {
        gte: dayStart(data.date),
        lte: dayEnd(data.date),
      },
    })
  } else if (data.from || data.to) {
    filters.push({
      date: {
        ...(data.from ? { gte: dayStart(data.from) } : {}),
        ...(data.to ? { lte: dayEnd(data.to) } : {}),
      },
    })
  }

  return filters.length ? { AND: filters } : undefined
}

export async function listJinisRecords(data: ListJinisInput) {
  const where = await buildJinisWhereFilters(data)
  const { page, pageSize, skip, take } = paginationArgs(data.page, data.pageSize)
  const filterWhere = await buildJinisWhereFilters({
    ...data,
    active: undefined,
  })
  const andClause = filterWhere?.AND ?? []

  const [records, total, allCount, activeCount, sums] = await Promise.all([
    prisma.jinis.findMany({
      where,
      orderBy: [{ slNo: data.slNoSort ?? 'desc' }, { id: 'asc' }],
      skip,
      take,
      select: jinisListSelect,
    }),
    prisma.jinis.count({ where }),
    prisma.jinis.count({ where: filterWhere }),
    prisma.jinis.count({
      where: { AND: [...andClause, { active: true }] },
    }),
    prisma.jinis.aggregate({
      where,
      _sum: { credit: true, goldWeight: true, silverWeight: true },
    }),
  ])

  return {
    records: records.map(serializeJinis),
    total,
    allCount,
    activeCount,
    summary: {
      credit: sums._sum.credit ?? 0,
      goldWeight: aggregateDecimal(sums._sum.goldWeight),
      silverWeight: aggregateDecimal(sums._sum.silverWeight),
    },
    page,
    pageSize,
  }
}

export async function listJinisLinkOptions(query?: string) {
  const searchWhere = await buildLinkOptionsSearchWhere('Jinis', query)
  const where = withActiveLinkOptionsFilter(searchWhere)

  return prisma.jinis.findMany({
    where,
    select: {
      id: true,
      slNo: true,
      name: true,
    },
    orderBy: { slNo: 'desc' },
    take: LINK_OPTIONS_LIMIT,
  })
}

export async function listJinisCalculatorLookup(query?: string) {
  const where = await buildLinkOptionsSearchWhere('Jinis', query)
  if (!where) return []

  return prisma.jinis.findMany({
    where,
    select: {
      id: true,
      slNo: true,
      name: true,
      credit: true,
      date: true,
      active: true,
    },
    orderBy: { slNo: 'desc' },
    take: LINK_OPTIONS_LIMIT,
  })
}

export async function getJinisRecord(data: JinisIdInput) {
  const record = await prisma.jinis.findUnique({
    where: { id: data.id },
    select: jinisListSelect,
  })
  return record ? serializeJinis(record) : null
}

export async function createJinisRecord(
  data: CreateJinisInput,
  createdById: string,
) {
  const date = canonicalizeCalendarDate(data.date)

  const record = await prisma.jinis.create({
    data: {
      slNo: data.slNo,
      name: data.name,
      fatherName: data.fatherName,
      phoneNo: data.phoneNo,
      credit: data.credit,
      address: data.address ?? null,
      type: data.type,
      date,
      active: data.active,
      goldWeight: data.goldWeight ?? null,
      silverWeight: data.silverWeight ?? null,
      goldDetails: data.goldDetails ?? null,
      silverDetails: data.silverDetails ?? null,
      createdById,
    },
    select: jinisListSelect,
  })

  await refreshDailyCalculationsForDates([record.date])
  return serializeJinis(record)
}

export async function updateJinisRecord(data: UpdateJinisInput) {
  const existing = await prisma.jinis.findUnique({
    where: { id: data.id },
  })

  if (!existing) {
    return null
  }

  const { id, date: dateInput, settledAt: settledAtInput, ...fields } = data
  const date = dateInput === undefined
    ? undefined
    : canonicalizeCalendarDate(dateInput)
  const settledAt = canonicalizeOptionalCalendarDate(settledAtInput)
  const definedFields = Object.fromEntries(
    Object.entries(fields).filter(([, value]) => value !== undefined),
  )

  const record = await prisma.jinis.update({
    where: { id },
    data: {
      ...definedFields,
      ...(date ? { date } : {}),
      ...(settledAt !== undefined ? { settledAt } : {}),
    },
    select: jinisListSelect,
  })

  await refreshDailyCalculationsForDates([
    existing.date,
    existing.settledAt,
    record.date,
    record.settledAt,
  ])
  return serializeJinis(record)
}

export async function deleteJinisRecord(data: JinisIdInput) {
  const existing = await prisma.jinis.findUnique({
    where: { id: data.id },
  })

  if (!existing) {
    return null
  }

  await prisma.jinis.delete({
    where: { id: data.id },
  })

  await refreshDailyCalculationsForDates([existing.date, existing.settledAt])
  return { id: data.id }
}

export async function settleJinisRecord(data: SettleJinisInput) {
  const existing = await prisma.jinis.findUnique({
    where: { id: data.id },
  })

  if (!existing) {
    return null
  }

  const record = await prisma.jinis.update({
    where: { id: data.id },
    data: {
      active: false,
      settledAt: canonicalizeCalendarDate(data.settledAt ?? new Date()),
    },
    select: jinisListSelect,
  })

  await refreshDailyCalculationsForDates([
    existing.date,
    existing.settledAt,
    record.date,
    record.settledAt,
  ])
  return serializeJinis(record)
}

export async function sumActiveJinisCredit() {
  const result = await prisma.jinis.aggregate({
    where: { active: true },
    _sum: { credit: true },
  })

  return result._sum.credit ?? 0
}

export async function sumActiveJinisWeights() {
  const result = await prisma.jinis.aggregate({
    where: { active: true },
    _sum: { goldWeight: true, silverWeight: true },
  })

  return {
    goldWeight: serializeWeight(result._sum.goldWeight) ?? '0.000',
    silverWeight: serializeWeight(result._sum.silverWeight) ?? '0.000',
  }
}
