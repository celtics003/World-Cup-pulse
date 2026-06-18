import React from "react";
import { renderToStream } from "@react-pdf/renderer";
import { FitCoachPDF } from "./templates";
import type { WorkoutPlanData, MealPlanData, GroceryListData } from "@/types";

interface PDFExportOptions {
  type: "workout" | "meal" | "grocery" | "full";
  userInfo: {
    name?: string;
    age?: number;
    gender?: string;
    height?: number;
    weight?: number;
    goal?: string;
  };
  workoutPlan?: WorkoutPlanData;
  mealPlan?: MealPlanData;
  groceryList?: GroceryListData;
  macros?: {
    calories: number;
    protein_g: number;
    carbs_g: number;
    fat_g: number;
  };
}

export async function generatePDFBuffer(options: PDFExportOptions): Promise<Uint8Array> {
  const element = React.createElement(FitCoachPDF, options as any);
  const stream: any = await (renderToStream as any)(element);
  const chunks: Uint8Array[] = [];
  for await (const chunk of stream as AsyncIterable<Uint8Array>) {
    chunks.push(chunk);
  }
  const totalLength = chunks.reduce((acc, chunk) => acc + chunk.length, 0);
  const result = new Uint8Array(totalLength);
  let offset = 0;
  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.length;
  }
  return result;
}

export async function downloadPDF(options: PDFExportOptions): Promise<Blob> {
  const uint8Array = await generatePDFBuffer(options);
  return new Blob([uint8Array as BlobPart], { type: "application/pdf" });
}