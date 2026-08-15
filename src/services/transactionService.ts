import { HttpError } from "../middleware/errorHandler.js";
import {
  connectLabelsToTransaction,
  ensureLabelsExist,
  findTransactions,
  findTransactionsByLabel,
  getLabelById,
  getTransactionById,
  removeLabelFromTransaction,
} from "../repositories/transactionRepository.js";

export type AddLabelsInput = {
  labels?: string[];
  labelIds?: number[];
};

export async function listTransactions(label?: string) {
  if (label) {
    return findTransactionsByLabel(label);
  }

  return findTransactions();
}

export async function addLabelsToTransaction(transactionId: number, payload: AddLabelsInput) {
  const transaction = await getTransactionById(transactionId);

  if (!transaction) {
    throw new HttpError(404, "Transaction not found");
  }

  const rawLabelNames = payload.labels ?? [];
  const rawLabelIds = payload.labelIds ?? [];

  if (rawLabelNames.length === 0 && rawLabelIds.length === 0) {
    throw new HttpError(400, "Please provide at least one label name or label id");
  }

  const resolvedLabelIds: number[] = [...rawLabelIds];

  if (rawLabelNames.length > 0) {
    const createdLabels = await ensureLabelsExist(rawLabelNames);
    for (const label of createdLabels) {
      resolvedLabelIds.push(label.id);
    }
  }

  if (resolvedLabelIds.length === 0) {
    throw new HttpError(400, "No valid labels were provided");
  }

  await connectLabelsToTransaction(transactionId, resolvedLabelIds);

  return getTransactionById(transactionId);
}

export async function deleteTransactionLabel(transactionId: number, labelId: number) {
  const transaction = await getTransactionById(transactionId);

  if (!transaction) {
    throw new HttpError(404, "Transaction not found");
  }

  const label = await getLabelById(labelId);

  if (!label) {
    throw new HttpError(404, "Label not found");
  }

  const result = await removeLabelFromTransaction(transactionId, labelId);

  if (result.count === 0) {
    throw new HttpError(404, "This label is not attached to the transaction");
  }

  return {
    success: true,
    message: "Label removed from transaction",
    transactionId,
    labelId,
  };
}
