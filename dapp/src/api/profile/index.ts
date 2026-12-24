import { ProfileEndpoints } from './profileApiConstants';
import {
  TransactionResponse,
  UserAssetsResponse,
  UserDetailsResponse,
  WalletStatsResponse,
} from './profileApiTypes';
import { globalApi } from '..';
import {
  INetworkSuccessResponse,
  PaginatedSuccessResponse,
} from '../../@types/appTypes';
import {
  GET_METHOD,
  POST_METHOD,
  PUT_METHOD,
} from '../../constants/appConstants';

const profileApi = globalApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (build) => ({
    getUserDetails: build.query<
      INetworkSuccessResponse<UserDetailsResponse>,
      string
    >({
      query: (payload) => ({
        url: ProfileEndpoints.Get_Profile_Details.replace(
          ':userFirebaseId',
          payload
        ),
        method: GET_METHOD,
      }),
      providesTags: ['Profile'],
    }),

    updateUserDetails: build.mutation<
      INetworkSuccessResponse<UserDetailsResponse>,
      { userFirebaseId: string; data: FormData; create?: boolean }
    >({
      query: (payload) => ({
        url: ProfileEndpoints.Update_Profile.replace(
          ':userFirebaseId',
          payload.userFirebaseId
        ),
        method: payload.create ? POST_METHOD : PUT_METHOD,
        data: payload.data,
      }),
      invalidatesTags: ['Profile', 'WalletStats', 'Holdings'],
    }),

    getWalletStats: build.query<
      INetworkSuccessResponse<WalletStatsResponse>,
      string
    >({
      query: (payload) => ({
        url: ProfileEndpoints.Get_Wallet_Stats.replace(
          ':userFirebaseId',
          payload
        ),
        method: GET_METHOD,
      }),
      providesTags: ['WalletStats'],
    }),

    getUserAssets: build.query<
      PaginatedSuccessResponse<UserAssetsResponse[]>,
      { page: number; limit: number; userFirebaseId: string }
    >({
      query: (payload) => ({
        url: ProfileEndpoints.Get_Holdings.replace(
          ':userFirebaseId',
          payload.userFirebaseId
        ),
        method: GET_METHOD,
        params: {
          page: payload.page,
          limit: payload.limit,
        },
      }),
      providesTags: ['Holdings'],
    }),

    getUserTransactions: build.query<
      PaginatedSuccessResponse<TransactionResponse[]>,
      { page: number; limit: number; userFirebaseId: string }
    >({
      query: (payload) => ({
        url: ProfileEndpoints.Get_Transactions.replace(
          ':userFirebaseId',
          payload.userFirebaseId
        ),
        method: GET_METHOD,
        params: {
          page: payload.page,
          limit: payload.limit,
          sort: { created_at: 'desc' },
        },
      }),
      providesTags: ['Transactions'],
    }),
  }),
});

export const {
  useGetUserDetailsQuery,
  useUpdateUserDetailsMutation,
  useGetWalletStatsQuery,
  useGetUserAssetsQuery,
  useGetUserTransactionsQuery,
} = profileApi;
