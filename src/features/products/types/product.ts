export type ApiReview = {
  rating: number;
  comment: string;
  date: string;
  reviewerName: string;
  reviewerEmail?: string;
};

export type ApiProduct = {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  thumbnail: string;
  images: string[];
  rating: number;
  reviews?: ApiReview[];
  tags?: string[];
  brand?: string;
  availabilityStatus?: string;
  warrantyInformation?: string;
  shippingInformation?: string;
  returnPolicy?: string;
};

export type ProductReview = {
  rating: number;
  comment: string;
  date: string;
  reviewerName: string;
};

export type Product = {
  id: string;
  title: string;
  price: number;
  rating: number;
  reviewsCount: number;
  image: string;
  images?: string[];
  category: string;
  description?: string;
  tags?: string[];
  brand?: string;
  availabilityStatus?: string;
  warrantyInformation?: string;
  shippingInformation?: string;
  returnPolicy?: string;
  reviews?: ProductReview[];
};

export function mapApiProductToProduct(apiItem: ApiProduct): Product {
  return {
    id: String(apiItem.id),
    title: apiItem.title,
    price: apiItem.price,
    rating: Number(apiItem.rating.toFixed(1)),
    reviewsCount: apiItem.reviews?.length ?? 0,
    image: apiItem.thumbnail,
    images: apiItem.images,
    category: apiItem.category,
    description: apiItem.description,
    tags: apiItem.tags,
    brand: apiItem.brand,
    availabilityStatus: apiItem.availabilityStatus,
    warrantyInformation: apiItem.warrantyInformation,
    shippingInformation: apiItem.shippingInformation,
    returnPolicy: apiItem.returnPolicy,
    reviews: apiItem.reviews?.map((review) => ({
      rating: review.rating,
      comment: review.comment,
      date: review.date,
      reviewerName: review.reviewerName,
    })),
  };
}
