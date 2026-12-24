export const AXIOS_TIMEOUT_TIME = 90000;
export const AXIOS_TIMEOUT_MSG = 'Request Timeout';
export const TOKEN_EXPIRED_MSG = 'session expired. please login again';
export const REFETCH_TIME = 43200000;

export const GLOBAL_API_REDUCER_PATH = 'globalApi' as const;

// API METHODS
export const GET_METHOD = 'GET';
export const POST_METHOD = 'POST';
export const PUT_METHOD = 'PUT';
export const DELETE_METHOD = 'DELETE';

export const faqs = [
  {
    question: 'What is Settley?',
    answer:
      'Settley is building infrastructure for documented ownership and conditional liquidity across real-world assets. The framework is not limited to property.',
  },
  {
    question: 'Which assets are in the register?',
    answer:
      'Our first physical asset acquisition is silver bullion. The earlier property listings are proofs of concept, not live investment offerings. Other asset classes are research scope, not represented holdings.',
  },
  {
    question: 'What has been confirmed for Asset #001?',
    answer:
      'The silver purchase is confirmed. Legal title, custody confirmation, dated valuation, tokenization and the conditional liquidity model have not yet been validated.',
  },
  {
    question: 'How would ownership be documented?',
    answer:
      'Each asset needs its own legal structure, custody arrangement, valuation and documented rights. Tokenized interests would represent those defined rights, not automatically establish them.',
  },
  {
    question: 'What is conditional liquidity?',
    answer:
      'The proposed protocol connects eligible tokenized assets to funded purchase and credit facilities. Available liquidity would depend on settled capital, valuation quality, facility limits, eligibility and enforceable recovery rights; it is not guaranteed.',
  },
  {
    question: 'Can I invest or borrow now?',
    answer:
      'The asset register records development progress. The property and vault experiences are demonstrations, not offers to buy tokens, lend, borrow or earn a return.',
  },
  {
    question: 'How does Settley approach compliance?',
    answer:
      'Asset-specific legal arrangements, participant eligibility, transfer controls and enforceable rights are design requirements. Any future service would require the applicable permissions and arrangements for its asset and jurisdiction.',
  },
];
