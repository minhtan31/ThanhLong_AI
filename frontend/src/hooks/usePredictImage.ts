import { useMutation } from "@tanstack/react-query";
import axiosClient from "../api/axiosClient";
import type { PredictionResponse } from "../types/prediction";

const predictImage = async (file: File): Promise<PredictionResponse> => {
  const formData = new FormData();

  // Backend FastAPI của bạn nhận field tên là "file"
  formData.append("file", file);

  const response = await axiosClient.post<PredictionResponse>(
    "/predict/image",
    formData
  );

  return response.data;
};

export const usePredictImage = () => {
  return useMutation({
    mutationFn: predictImage,
  });
};