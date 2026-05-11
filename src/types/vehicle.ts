export interface VehicleDocument {
  id: string;
  documentName: string;
  issueDate: string;
  expiryDate: string;
  documentImage: string;
  status: string;
}

export interface Vehicle {
  id: string;
  licensePlate: string;
  vehicleType: string;
  brand: string;
  model: string;
  year: number;
  color: string;
  fuelType: string;
  vin: string;
  status: 'Active' | 'Scheduled' | 'Under Maintenance' | 'Deactivated';
  mileage: number;
  engineType?: string;
  horsepower?: number;
  transmission?: string;
  fuelEconomy?: number;
  length?: number;
  width?: number;
  height?: number;
  seatingCapacity?: number;
  features?: string | string[];
  featuresTechnology?: string;
  serviceType?: string;
  createdAt: string;
  frontViewImage?: string;
  rearViewImage?: string;
  interiorViewImage?: string;
  sideViewImage?: string;
  leftSideImage?: string;
  rightSideImage?: string;
  documents?: VehicleDocument[];
}

export interface Driver {
  id: string;
  name: string;
  rating: number;
  experience: string;
}
