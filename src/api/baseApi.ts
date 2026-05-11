import { fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query';
import Config from 'react-native-config';

// The token from the prompt description
const hardcodedToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5OTg1MWFiY2JjYjBkZDYwN2IzMjAzZCIsImVtYWlsIjoiamFnYTU1amtAZ21haWwuY29tIiwiaWF0IjoxNzc4MTUyMjYxLCJleHAiOjE3ODA3NDQyNjF9.oKXDk4w3vMv2ZaVwB9PIDc6Jyw3r9usiTMIywf65t7U';

const rawBaseQuery = fetchBaseQuery({
  baseUrl:  'https://jdbe5dance.com/api/fleetowners/courier_logistics', 
  prepareHeaders: (headers) => {
    headers.set('Authorization', `Bearer ${hardcodedToken}`);
    return headers;
  },
});

export const baseQuery: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  console.log('>>> API Request:', JSON.stringify(args, null, 2));
  const result = await rawBaseQuery(args, api, extraOptions);
  console.log('<<< API Response:', JSON.stringify(result, null, 2));
  return result;
};
