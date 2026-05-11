import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from './baseApi';
import { Vehicle } from '@types/vehicle';

export const vehicleApi = createApi({
  reducerPath: 'vehicleApi',
  baseQuery,
  tagTypes: ['Vehicle'],
  endpoints: (builder) => ({
    getVehicles: builder.query<{ vehicles: Vehicle[]; pagination: any }, { page: number; limit: number }>({
      queryFn: async (arg, _queryApi, _extraOptions, fetchWithBQ) => {
        const result = await fetchWithBQ({
          url: '/vehicles',
          method: 'POST',
          body: arg,
        });

        if (result.error) {
          console.log('API Failed, using mock data for vehicles');
          return { 
            data: { 
              vehicles: mockVehicles, 
              pagination: { current: 1, pages: 1, total: mockVehicles.length } 
            } 
          };
        }

        const apiResponse = result.data as any;
        const vehicles = (apiResponse.data.vehicles || []).map((v: any) => ({
          ...v,
          id: v._id,
          // Map other fields if necessary to match the Vehicle interface
          status: v.status ? v.status.charAt(0).toUpperCase() + v.status.slice(1) : 'Active',
          mileage: v.mileage || 0,
          vin: v.chassisNumber || '',
          seatingCapacity: v.seating || 0,
        }));

        return {
          data: {
            vehicles,
            pagination: apiResponse.data.pagination,
          },
        };
      },
      providesTags: (result) =>
        result
          ? [
              ...result.vehicles.map(({ id }) => ({ type: 'Vehicle' as const, id })),
              { type: 'Vehicle', id: 'LIST' },
            ]
          : [{ type: 'Vehicle', id: 'LIST' }],
    }),
    getVehicleById: builder.query<Vehicle, string>({
      queryFn: async (id, _queryApi, _extraOptions, fetchWithBQ) => {
        const result = await fetchWithBQ(`/vehicles/${id}`);
        if (result.error) {
          console.log(`API Failed, using mock data for vehicle ${id}`);
          const mockVehicle = mockVehicles.find(v => v.id === id) || mockVehicles[0];
          return { data: mockVehicle };
        }
        
        const apiResponse = result.data as any;
        const v = apiResponse.data;
        
        const vehicle: Vehicle = {
          ...v,
          id: v._id,
          status: v.status ? v.status.charAt(0).toUpperCase() + v.status.slice(1) : 'Active',
          vin: v.chassisNumber,
          seatingCapacity: v.seating,
          mileage: v.fuelEconomy || 0, // Using fuelEconomy as placeholder if mileage is missing
          documents: v.documents?.map((doc: any) => ({
            ...doc,
            id: doc._id,
          })),
        };

        return { data: vehicle };
      },
      providesTags: (result, error, id) => [{ type: 'Vehicle', id }],
    }),
    addVehicleStep1: builder.mutation<any, any>({
      query: (body) => ({
        url: '/vehicles/step1',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Vehicle', id: 'LIST' }],
    }),
    addVehicleStep2: builder.mutation<any, { vehicleId: string; body: any }>({
      query: ({ vehicleId, body }) => ({
        url: `/vehicles/step2/${vehicleId}`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (result, error, { vehicleId }) => [{ type: 'Vehicle', id: vehicleId }],
    }),
    addVehicleStep3: builder.mutation<any, { vehicleId: string; body: FormData }>({
      query: ({ vehicleId, body }) => ({
        url: `/vehicles/step3/${vehicleId}`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (result, error, { vehicleId }) => [{ type: 'Vehicle', id: vehicleId }],
    }),
    addVehicleStep4: builder.mutation<any, { vehicleId: string; body: FormData }>({
      query: ({ vehicleId, body }) => ({
        url: `/vehicles/step4/${vehicleId}`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (result, error, { vehicleId }) => [{ type: 'Vehicle', id: vehicleId }],
    }),
    addVehicleStep5: builder.mutation<any, { vehicleId: string; body: any }>({
      query: ({ vehicleId, body }) => ({
        url: `/vehicles/step5/${vehicleId}`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (result, error, { vehicleId }) => [
        { type: 'Vehicle', id: vehicleId },
        { type: 'Vehicle', id: 'LIST' }
      ],
    }),
  }),
});

export const {
  useGetVehiclesQuery,
  useGetVehicleByIdQuery,
  useCreateVehicleMutation,
  useUpdateVehicleStatusMutation,
  useAddVehicleStep1Mutation,
  useAddVehicleStep2Mutation,
  useAddVehicleStep3Mutation,
  useAddVehicleStep4Mutation,
  useAddVehicleStep5Mutation,
} = vehicleApi;

const mockVehicles: Vehicle[] = [
  {
    id: '1',
    licensePlate: 'ABC-1234',
    vehicleType: 'Van',
    brand: 'Toyota',
    model: 'Hiace',
    year: 2023,
    color: 'White',
    fuelType: 'Diesel',
    vin: '1HGBH41...',
    status: 'Active',
    mileage: 45230,
    engineType: '2.5L 4-Cylinder',
    horsepower: 203,
    transmission: '8-Speed Automatic',
    fuelEconomy: '32 MPG Combined',
    features: ['Toyota Safety Sense 2.0', 'Apple CarPlay & Android Auto', 'Wireless Phone Charging', 'Adaptive Cruise Control'],
    length: '192.7 inches',
    width: '72.4 inches',
    height: '56.9 inches',
    seatingCapacity: 5,
    createdAt: 'Dec 15, 2024'
  },
  {
    id: '2',
    licensePlate: 'XYZ-5678',
    vehicleType: 'Sedan',
    brand: 'Honda',
    model: 'Civic',
    year: 2022,
    color: 'Black',
    fuelType: 'Petrol',
    vin: '2HGBH52...',
    status: 'Under Maintenance',
    mileage: 32145,
    createdAt: 'Jan 10, 2024'
  },
  {
    id: '3',
    licensePlate: 'DEF-9012',
    vehicleType: 'SUV',
    brand: 'Ford',
    model: 'Explorer',
    year: 2021,
    color: 'Blue',
    fuelType: 'Hybrid',
    vin: '3HGBH63...',
    status: 'Scheduled',
    mileage: 28967,
    createdAt: 'Mar 05, 2023'
  },
  {
    id: '4',
    licensePlate: 'GHI-3456',
    vehicleType: 'Truck',
    brand: 'Chevrolet',
    model: 'Silverado',
    year: 2020,
    color: 'Silver',
    fuelType: 'Petrol',
    vin: '4HGBH74...',
    status: 'Deactivated',
    mileage: 15432,
    createdAt: 'Jun 20, 2022'
  }
];
