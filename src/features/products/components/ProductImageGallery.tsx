import { Image } from 'expo-image';
import { useState } from 'react';
import { Animated, ScrollView, StyleSheet, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';
import { usePulseAnimation } from '@/hooks/usePulseAnimation';

type ProductImageGalleryProps = {
  images: string[];
};

type GallerySlideProps = {
  uri: string;
  width?: number;
};

function GallerySlide({ uri, width }: GallerySlideProps) {
  const [loaded, setLoaded] = useState(false);
  const pulseOpacity = usePulseAnimation();

  return (
    <View style={[styles.slideFrame, width ? { width } : styles.singleSlide]}>
      {!loaded && (
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            styles.imageSkeleton,
            { opacity: pulseOpacity },
          ]}
        />
      )}
      <Image
        source={{ uri }}
        style={styles.heroImage}
        contentFit="contain"
        cachePolicy="memory-disk"
        transition={200}
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
      />
    </View>
  );
}

/**
 * Swipeable product image gallery with per-image pulsing grey skeleton
 * while remote images download and pagination dots for multi-image items.
 */
export function ProductImageGallery({ images }: ProductImageGalleryProps) {
  const [galleryWidth, setGalleryWidth] = useState(0);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const hasMultipleImages = images.length > 1;

  return (
    <View>
      <View
        style={styles.imageCard}
        onLayout={(e) => setGalleryWidth(e.nativeEvent.layout.width)}
      >
        {hasMultipleImages && galleryWidth > 0 ? (
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => {
              const index = Math.round(
                e.nativeEvent.contentOffset.x / galleryWidth
              );
              setActiveImageIndex(index);
            }}
          >
            {images.map((uri, index) => (
              <GallerySlide
                key={`${uri}-${index}`}
                uri={uri}
                width={galleryWidth}
              />
            ))}
          </ScrollView>
        ) : (
          <GallerySlide uri={images[0]} />
        )}
      </View>

      {hasMultipleImages && (
        <View style={styles.dotsRow}>
          {images.map((uri, index) => (
            <View
              key={`${uri}-${index}`}
              style={[styles.dot, index === activeImageIndex && styles.dotActive]}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  imageCard: {
    backgroundColor: Colors.light.backgroundElement,
    borderRadius: Radius.card,
    height: 280,
    borderWidth: 1,
    borderColor: Colors.light.border,
    overflow: 'hidden',
  },
  slideFrame: {
    position: 'relative',
    height: '100%',
    padding: Spacing.two,
    alignItems: 'center',
    justifyContent: 'center',
  },
  singleSlide: {
    flex: 1,
  },
  imageSkeleton: {
    backgroundColor: Colors.light.backgroundSelected,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.sm,
  },
  dot: {
    width: Spacing.sm,
    height: Spacing.sm,
    borderRadius: Radius.pill,
    backgroundColor: Colors.light.border,
  },
  dotActive: {
    width: Spacing.base,
    backgroundColor: Colors.light.primary,
  },
});
