import type {
  AccountProps,
  CampaignProps,
  CardProps,
  CatalogProps,
  CheckoutProps,
  DetailProps,
  HeroProps,
  Kit,
  RecommendationsProps,
} from './shared/contracts';
import type { ComponentType } from 'react';

export type Modules = {
  catalog: {
    Hero: ComponentType<HeroProps>;
    Catalog: ComponentType<CatalogProps>;
    Campaign: ComponentType<CampaignProps>;
  };
  product: {
    ProductCard: ComponentType<CardProps>;
    ProductDetail: ComponentType<DetailProps>;
    Recommendations: ComponentType<RecommendationsProps>;
  };
  checkout: { Checkout: ComponentType<CheckoutProps> };
  account: { Account: ComponentType<AccountProps> };
  design: { v1: Kit; v2: Kit };
};

export { createStoreRuntime, loadContainer, describeConfig } from './delivery';

const LOAD_TIMEOUT_MS = 10_000;

/** Rejects if a remote does not answer in time. A stalled connection reports no error. */
export async function withTimeout<T>(load: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`Timed out after ${LOAD_TIMEOUT_MS}ms`)),
      LOAD_TIMEOUT_MS
    );
  });
  try {
    return await Promise.race([load, deadline]);
  } finally {
    clearTimeout(timer!);
  }
}
