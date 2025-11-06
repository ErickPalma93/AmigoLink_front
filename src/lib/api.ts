"use client"
import { toast } from "@/hooks/use-toast";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://localhost:5001/api";

export function getBackendToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  return localStorage.getItem('authToken');
}

export function setBackendToken(token: string): void {
  if (typeof window !== "undefined") {
    localStorage.setItem('authToken', token);
  }
}

export function removeBackendToken(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem('authToken');
  }
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getBackendToken();
  const headers = new Headers(options.headers || {});
  
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    removeBackendToken();
    if (typeof window !== "undefined") {
        if(window.location.pathname !== '/login') {
            window.location.href = '/login';
        }
    }
    toast({
        title: "Sessão expirada",
        description: "Faça login novamente para continuar.",
        variant: "destructive",
    });
    throw new Error("Não autorizado");
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: `Erro: ${response.statusText}` }));
    throw new Error(errorData.message || 'Ocorreu um erro na requisição.');
  }

  if (response.status === 204) {
    return null as T;
  }

  return response.json() as Promise<T>;
}
