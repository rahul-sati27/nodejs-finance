import type { Prisma } from "@prisma/client";

import { prisma } from "../lib/prisma.js";

export async function getTransactionById(transactionId: number) {
  return prisma.transaction.findUnique({
    where: { id: transactionId },
    include: {
      account: true,
      category: true,
      labels: { include: { label: true } },
    },
  });
}

export async function findTransactionsByLabel(labelName: string) {
  return prisma.transaction.findMany({
    where: {
      labels: {
        some: {
          label: {
            name: {
              equals: labelName,
              mode: "insensitive",
            },
          },
        },
      },
    },
    include: {
      account: true,
      category: true,
      labels: { include: { label: true } },
    },
  });
}

export async function findTransactions() {
  return prisma.transaction.findMany({
    include: {
      account: true,
      category: true,
      labels: { include: { label: true } },
    },
  });
}

export async function getLabelByName(labelName: string) {
  return prisma.label.findFirst({
    where: {
      name: {
        equals: labelName,
        mode: "insensitive",
      },
    },
  });
}

export async function getLabelById(labelId: number) {
  return prisma.label.findUnique({
    where: { id: labelId },
  });
}

export async function ensureLabelsExist(labels: string[]) {
  const uniqueLabels = [...new Set(labels.map((label) => label.trim()).filter(Boolean))];

  const createdLabels = await Promise.all(
    uniqueLabels.map(async (label) => {
      const existing = await getLabelByName(label);

      if (existing) {
        return existing;
      }

      return prisma.label.create({
        data: { name: label },
      });
    }),
  );

  return createdLabels;
}

export async function connectLabelsToTransaction(
  transactionId: number,
  labelIds: number[],
) {
  const uniqueLabelIds = [...new Set(labelIds)];

  await Promise.all(
    uniqueLabelIds.map((labelId) =>
      prisma.transactionLabel.upsert({
        where: {
          transactionId_labelId: {
            transactionId,
            labelId,
          },
        },
        update: {},
        create: {
          transactionId,
          labelId,
        },
      }),
    ),
  );
}

export async function removeLabelFromTransaction(transactionId: number, labelId: number) {
  return prisma.transactionLabel.deleteMany({
    where: {
      transactionId,
      labelId,
    },
  });
}

export async function getTransactionLabels(transactionId: number) {
  return prisma.transactionLabel.findMany({
    where: { transactionId },
    include: { label: true },
  });
}

export function mapTransactionWithLabels<T extends { labels: Prisma.JsonValue[] }>(transaction: T) {
  return {
    ...transaction,
    labels: transaction.labels.map((entry) => ("label" in (entry as Record<string, unknown>) ? (entry as { label: unknown }).label : entry)),
  };
}
