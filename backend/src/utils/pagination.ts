import { Request } from "express";
import db from "../db";
import { off } from "process";

interface PaginationParams {
  req: Request;
  tableName: string;
  filter?: {
    clause: string; // e.g., "user_id = $1"
    params: any[]; // e.g., [userId]
  };
};

export interface PaginationResult {
  limit: number;
  offset: number;
  totalItems: number;
  totalPages: number;
  currentPage: number;
}

export const getPagination = async ({ req, tableName, filter }: PaginationParams): Promise<PaginationResult> => {
  const page = parseInt(req.query.page as string || '1', 10);
  const limit = parseInt(req.query.limit as string || '10', 10);

  if (isNaN(page) || page < 1 || isNaN(limit) || limit < 1) {
    throw new Error("Invalid pagination parameters");
  }

  const offset = (page - 1) * limit;

  let totalItemsQuery = `SELECT COUNT(*) FROM ${tableName}`;
  let queryParams = filter ? filter.params : [];

  if (filter) {
    totalItemsQuery += `${filter.clause}`;
  }

  const totalResult = await db.query(totalItemsQuery, queryParams);
  const totalItems = parseInt(totalResult.rows[0].count, 10);
  const totalPages = Math.ceil(totalItems / limit);
  
  return {
    limit,
    offset,
    totalItems,
    totalPages,
    currentPage: page,
  };
}

