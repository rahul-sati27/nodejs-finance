import { z } from "zod";

import { HttpError } from "../middleware/errorHandler.js";
import { addLabelsToTransaction, deleteTransactionLabel, listTransactions } from "../services/transactionService.js";

const addLabelsSchema = z.object({
  labels: z.array(z.string().trim().min(1)).optional(),
  labelIds: z.array(z.coerce.number().int().positive()).optional(),
}).refine((data) => Boolean(data.labels?.length || data.labelIds?.length), {
  message: "At least one label or labelId is required",
  path: ["labels"],
});

export async function getTransactionsController(req: any, res: any, next: any) {
  try {
    const label = typeof req.query.label === "string" ? req.query.label : undefined;
    const transactions = await listTransactions(label);

    return res.status(200).json({
      success: true,
      data: transactions,
    });
  } catch (error) {
    next(error);
  }
}

export async function addLabelsController(req: any, res: any, next: any) {
  try {
    const transactionId = Number(req.params.id);

    if (!Number.isInteger(transactionId) || transactionId <= 0) {
      throw new HttpError(400, "Transaction id must be a positive integer");
    }

    const payload = addLabelsSchema.parse(req.body);
    const transaction = await addLabelsToTransaction(transactionId, payload);

    return res.status(200).json({
      success: true,
      data: transaction,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteLabelController(req: any, res: any, next: any) {
  try {
    const transactionId = Number(req.params.id);
    const labelId = Number(req.params.labelId);

    if (!Number.isInteger(transactionId) || transactionId <= 0) {
      throw new HttpError(400, "Transaction id must be a positive integer");
    }

    if (!Number.isInteger(labelId) || labelId <= 0) {
      throw new HttpError(400, "Label id must be a positive integer");
    }

    const result = await deleteTransactionLabel(transactionId, labelId);

    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}
