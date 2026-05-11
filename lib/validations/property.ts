import { z } from "zod"

export const propertyFormSchema = z.object({
  type: z.enum(["casa", "departamento", "oficina", "local_comercial", "terreno", "bodega"]),
  operation: z.enum(["venta", "arriendo"]),
  commune: z.string().min(2, "Ingresa la comuna").max(100),
  address: z.string().min(5, "Ingresa la dirección").max(200),
  price: z.number().positive("El precio debe ser mayor a 0"),
  currency: z.enum(["CLP", "UF"]),
  squareMeters: z.number().positive("Los metros cuadrados deben ser mayor a 0").max(50000),
  bedrooms: z.number().int().min(0).max(50),
  bathrooms: z.number().int().min(0).max(50),
  parkingSpots: z.number().int().min(0).max(50),
  amenities: z.array(z.string()).max(20),
  basicDescription: z.string().min(10, "Agrega una descripción básica").max(1000),
})

export type PropertyFormSchema = z.infer<typeof propertyFormSchema>
