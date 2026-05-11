export type PropertyType =
  | "casa"
  | "departamento"
  | "oficina"
  | "local_comercial"
  | "terreno"
  | "bodega"

export type OperationType = "venta" | "arriendo"
export type CurrencyType = "CLP" | "UF"

export interface PropertyFormData {
  type: PropertyType
  operation: OperationType
  commune: string
  address: string
  price: number
  currency: CurrencyType
  squareMeters: number
  bedrooms: number
  bathrooms: number
  parkingSpots: number
  amenities: string[]
  basicDescription: string
}
