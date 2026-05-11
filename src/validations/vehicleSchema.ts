import { z } from 'zod';

export const vehicleSchema = z.object({
  // Step 1: Vehicle Information
  licensePlate: z.string().min(1, 'License Plate is required'),
  vin: z.string().min(1, 'VIN is required'),
  vehicleType: z.string().min(1, 'Vehicle Type is required'),
  brand: z.string().min(1, 'Brand is required'),
  model: z.string().min(1, 'Model is required'),
  year: z.string().regex(/^\d{4}$/, 'Valid 4-digit year required'),
  color: z.string().min(1, 'Color is required'),
  fuelType: z.string().min(1, 'Fuel Type is required'),

  // Step 2: Engine & Performance
  engineType: z.string().min(1, 'Engine Type is required'),
  horsepower: z.string().min(1, 'Horsepower is required'),
  transmission: z.string().min(1, 'Transmission is required'),
  fuelEconomy: z.string().min(1, 'Fuel Economy is required'),
  length: z.string().optional(),
  width: z.string().optional(),
  height: z.string().optional(),
  seatingCapacity: z.string().optional(),

  // Step 5: Service Type
  serviceType: z.enum(['Delivery', 'Freight'], {
    errorMap: () => ({ message: 'Please select a service type' }),
  }),
});

export type VehicleFormValues = z.infer<typeof vehicleSchema>;
