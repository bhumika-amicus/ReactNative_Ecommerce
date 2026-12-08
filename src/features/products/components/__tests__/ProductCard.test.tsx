import { act, fireEvent, render, screen } from '@testing-library/react-native';

import type { Product } from '../../types/product';
import { ProductCard } from '../ProductCard';

const mockPush = jest.fn();
const mockAddToCart = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

jest.mock('@/context/CartContext', () => ({
  useCart: () => ({
    addToCart: mockAddToCart,
  }),
}));

const MOCK_PRODUCT: Product = {
  id: '42',
  title: 'Wireless Noise-Canceling Headphones',
  price: 129.5,
  rating: 4.7,
  reviewsCount: 18,
  image: 'https://example.com/headphones.webp',
  category: 'mobile-accessories',
};

describe('<ProductCard />', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders product title, formatted price, and rating', async () => {
    await render(<ProductCard product={MOCK_PRODUCT} />);

    expect(
      screen.getByText('Wireless Noise-Canceling Headphones')
    ).toBeTruthy();
    expect(screen.getByText('$129.50')).toBeTruthy();
    expect(screen.getByText('4.7')).toBeTruthy();
    expect(screen.getByText('Add')).toBeTruthy();
  });

  it('navigates to product detail when card is pressed', async () => {
    await render(<ProductCard product={MOCK_PRODUCT} />);

    await fireEvent.press(
      screen.getByLabelText(
        'View details for Wireless Noise-Canceling Headphones'
      )
    );

    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/product/[id]',
      params: { id: '42' },
    });
  });

  it('adds item to cart and shows Added feedback for 1.2s before resetting', async () => {
    await render(<ProductCard product={MOCK_PRODUCT} />);

    await fireEvent.press(
      screen.getByLabelText(
        'Add Wireless Noise-Canceling Headphones to cart'
      )
    );

    expect(mockAddToCart).toHaveBeenCalledWith(MOCK_PRODUCT, 1);
    expect(screen.getByText('Added')).toBeTruthy();
    expect(screen.queryByText('Add')).toBeNull();
    expect(mockPush).not.toHaveBeenCalled();

    await act(async () => {
      jest.advanceTimersByTime(1200);
    });

    expect(screen.getByText('Add')).toBeTruthy();
  });
});
