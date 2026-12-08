import { ChevronDown, ChevronUp, Star } from 'lucide-react-native';
import { useState } from 'react';
import {
  LayoutAnimation,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Colors, LineHeight, Radius, Spacing, Typography } from '@/constants/theme';
import type { ProductReview } from '../types/product';

type ProductReviewsSectionProps = {
  reviews?: ProductReview[];
  averageRating: number;
  onExpand?: () => void;
};

/**
 * Collapsible customer reviews accordion for the Product Detail screen.
 */
export function ProductReviewsSection({
  reviews,
  averageRating,
  onExpand,
}: ProductReviewsSectionProps) {
  const [expanded, setExpanded] = useState(false);

  if (!reviews || reviews.length === 0) return null;

  const handleToggle = () => {
    const nextExpanded = !expanded;
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded(nextExpanded);
    if (nextExpanded) {
      onExpand?.();
    }
  };

  return (
    <View style={styles.section}>
      <Pressable
        onPress={handleToggle}
        style={({ pressed }) => [
          styles.headerRow,
          pressed && styles.headerPressed,
        ]}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={`Customer reviews, ${reviews.length} reviews`}
      >
        <View style={styles.headerLeft}>
          <Text style={styles.heading}>
            Customer Reviews ({reviews.length})
          </Text>
          <View style={styles.summaryPill}>
            <Star
              size={12}
              color={Colors.light.star}
              fill={Colors.light.star}
            />
            <Text style={styles.summaryScore}>{averageRating}</Text>
          </View>
        </View>

        {expanded ? (
          <ChevronUp size={18} color={Colors.light.textSecondary} />
        ) : (
          <ChevronDown size={18} color={Colors.light.textSecondary} />
        )}
      </Pressable>

      {expanded && (
        <View style={styles.list}>
          {reviews.map((review, index) => (
            <View
              key={`${review.reviewerName}-${index}`}
              style={styles.reviewCard}
            >
              <View style={styles.reviewHeader}>
                <Text style={styles.reviewerName}>{review.reviewerName}</Text>
                <View style={styles.reviewRating}>
                  <Star
                    size={12}
                    color={Colors.light.star}
                    fill={Colors.light.star}
                  />
                  <Text style={styles.reviewScore}>{review.rating}</Text>
                </View>
              </View>
              <Text style={styles.reviewComment}>{review.comment}</Text>
              <Text style={styles.reviewDate}>
                {new Date(review.date).toLocaleDateString()}
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: Spacing.three,
    backgroundColor: Colors.light.surface,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.light.border,
    overflow: 'hidden',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.three,
  },
  headerPressed: {
    backgroundColor: Colors.light.backgroundElement,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  heading: {
    fontSize: Typography.body,
    fontWeight: '700',
    color: Colors.light.text,
  },
  summaryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    backgroundColor: Colors.light.background,
    paddingVertical: Spacing.xxs,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radius.pill,
  },
  summaryScore: {
    fontSize: Typography.caption,
    fontWeight: '700',
    color: Colors.light.text,
  },
  list: {
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  reviewCard: {
    backgroundColor: Colors.light.background,
    borderRadius: Radius.button,
    padding: Spacing.compact,
    gap: Spacing.xs,
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reviewerName: {
    fontSize: Typography.small,
    fontWeight: '700',
    color: Colors.light.text,
  },
  reviewRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
  },
  reviewScore: {
    fontSize: Typography.caption,
    fontWeight: '700',
    color: Colors.light.text,
  },
  reviewComment: {
    fontSize: Typography.caption,
    color: Colors.light.textSecondary,
    lineHeight: LineHeight.tight,
  },
  reviewDate: {
    fontSize: Typography.micro,
    color: Colors.light.textSecondary,
  },
});
