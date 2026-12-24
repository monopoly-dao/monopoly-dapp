import { globalApi } from '..';
import {
  Vault,
  Loan,
  LendPosition,
  AmountDueResponse,
  RequestLoanPayload,
  LendPayload,
  RepayPayload,
  NavResponse,
  Distribution,
  WindDownState,
  LoanIntentsResponse,
  AssetSubmission,
  CreateSubmissionPayload,
} from './vaultsApiTypes';
import { INetworkSuccessResponse } from '../../@types/appTypes';

// Mock data
const mockVault: Vault = {
  id: 'vault_mock',
  propertyId: 'prop_mock',
  collateralToken: 'PROPERTY_TOKEN',
  stablecoinToken: 'USDC',
  maxLtvRatio: 0.6,
  loans: [
    {
      id: 'loan_01',
      vaultId: 'vault_mock',
      borrowerId: '0x1234',
      pledgedTokenAmount: '35000',
      requestedAmount: 50000,
      fundedAmount: 12000,
      interestRate: 12,
      termMonths: 6,
      status: 'REQUESTED',
      propertyName: '14 Riverside Court',
    },
  ],
};

// Mock NAV
const mockNav: NavResponse = {
  assetToken: '0xCollateralToken',
  value: '284000000000000000000000', // 284,000 in 1e18
  publishedAt: Math.floor(Date.now() / 1000) - 10800, // 3h ago
  valid: true,
};

// Mock distributions
const mockDistributions: Distribution[] = [
  {
    id: 'dist_01',
    assetToken: '0xCollateralToken',
    amount: '1240.00',
    paymentToken: 'USDC',
    timestamp: '2025-06-12T00:00:00Z',
  },
  {
    id: 'dist_02',
    assetToken: '0xCollateralToken',
    amount: '1190.00',
    paymentToken: 'USDC',
    timestamp: '2025-05-12T00:00:00Z',
  },
];

// Mock wind-down state
const mockWindDown: WindDownState = {
  active: false,
};

// Mock loan intents (from subgraph)
const mockLoanIntents: LoanIntentsResponse = {
  borrowIntents: [
    {
      id: '4',
      borrower: '0xborrower',
      assetToken: '0xCollateralToken',
      paymentToken: '0xUSDC',
      collateralAmount: '35000',
      minLTVBps: '6000',
      maxRateBps: '1200',
      maxLiqPrice: '100000000',
      duration: '180',
      status: 'OPEN',
    },
  ],
  lendIntents: [
    {
      id: '2',
      lender: '0xlender',
      assetToken: '0xCollateralToken',
      paymentToken: '0xUSDC',
      maxPrincipal: '30000000000',
      ltvBps: '6500',
      rateBps: '1000',
      liqPrice: '100000000',
      status: 'OPEN',
    },
  ],
};

// Mock submissions
// All of these flows are illustrative until their contract/API is connected.
// Never send a request to an external endpoint and replace its result with a fixture.
function preview<T>(data: T): { data: INetworkSuccessResponse<T> } {
  return { data: { data, status: 200, message: 'Preview' } };
}
const notConnected = () => ({
  error: {
    status: 'CUSTOM_ERROR',
    data: 'Account vault service not connected',
  },
});
const vaultsApi = globalApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (build) => ({
    getVault: build.query<INetworkSuccessResponse<Vault>, string>({
      queryFn: (propertyId) => preview({ ...mockVault, propertyId }),
      providesTags: ['Vault'],
    }),
    requestLoan: build.mutation<
      INetworkSuccessResponse<Loan>,
      { vaultId: string; payload: RequestLoanPayload }
    >({
      queryFn: ({ payload }) =>
        preview({
          ...mockVault.loans[0],
          pledgedTokenAmount: String(payload.pledgedTokenAmount),
          requestedAmount: payload.requestedAmount,
          fundedAmount: 0,
          interestRate: payload.interestRate,
          termMonths: payload.termMonths,
        }),
    }),
    lend: build.mutation<
      INetworkSuccessResponse<Loan>,
      { loanId: string; payload: LendPayload }
    >({
      queryFn: ({ payload }) =>
        preview({ ...mockVault.loans[0], fundedAmount: payload.amountFunded }),
    }),
    repay: build.mutation<
      INetworkSuccessResponse<void>,
      { loanId: string; payload: RepayPayload }
    >({ queryFn: notConnected }),
    cancelBorrowIntent: build.mutation<INetworkSuccessResponse<void>, string>({
      queryFn: notConnected,
    }),
    cancelLendIntent: build.mutation<INetworkSuccessResponse<void>, string>({
      queryFn: notConnected,
    }),
    getAmountDue: build.query<
      INetworkSuccessResponse<AmountDueResponse>,
      string
    >({ queryFn: notConnected }),
    getUserLoans: build.query<INetworkSuccessResponse<Loan[]>, string>({
      queryFn: notConnected,
    }),
    getUserLendPositions: build.query<
      INetworkSuccessResponse<LendPosition[]>,
      string
    >({ queryFn: notConnected }),
    getUserSubmissions: build.query<
      INetworkSuccessResponse<AssetSubmission[]>,
      string
    >({ queryFn: notConnected }),
    getLoanIntents: build.query<
      INetworkSuccessResponse<LoanIntentsResponse>,
      string
    >({ queryFn: () => preview(mockLoanIntents) }),
    getNav: build.query<INetworkSuccessResponse<NavResponse>, string>({
      queryFn: () => preview(mockNav),
    }),
    getDistributions: build.query<
      INetworkSuccessResponse<Distribution[]>,
      string
    >({ queryFn: () => preview(mockDistributions) }),
    getWindDown: build.query<
      INetworkSuccessResponse<WindDownState | null>,
      string
    >({ queryFn: () => preview(mockWindDown) }),
    createSubmission: build.mutation<
      INetworkSuccessResponse<AssetSubmission>,
      CreateSubmissionPayload
    >({
      queryFn: (payload) =>
        preview({
          id: 'submission-preview',
          type: payload.type,
          streetAddress: '',
          city: '',
          stateOrProvince: '',
          country: '',
          postcode: '',
          status: 'PENDING',
          createdAt: '',
        }),
    }),
  }),
});

export const {
  useGetVaultQuery,
  useRequestLoanMutation,
  useLendMutation,
  useRepayMutation,
  useGetAmountDueQuery,
  useCancelBorrowIntentMutation,
  useCancelLendIntentMutation,
  useGetUserLoansQuery,
  useGetUserLendPositionsQuery,
  useGetLoanIntentsQuery,
  useGetNavQuery,
  useGetDistributionsQuery,
  useGetWindDownQuery,
  useCreateSubmissionMutation,
  useGetUserSubmissionsQuery,
} = vaultsApi;
