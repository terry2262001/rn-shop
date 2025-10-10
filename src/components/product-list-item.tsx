import { StyleSheet, Text, View, Image, Pressable} from 'react-native'
import React from 'react'
import { Product } from '../../assets/types/product'
import { Link } from 'expo-router/build/link/Link'
import { Tables } from '../types/database.type'

export const ProductListItem = ({product}: {product: Tables<'product'>}) => {
  return (
    <Link href={`/product/${product.slug}`} asChild>
      <Pressable style={styles.item}>
        <View style={styles.itemImageContainer}>
          <Image source={{ uri: product.heroImage }} style={styles.itemImage} />
        </View>
        <View style={styles.itemTextContainer}>
          <Text style={styles.textTitle}>{product.title}</Text>
          <Text style={styles.textPrice}>${product.price}</Text>
        </View>
      </Pressable>
    </Link>
  );
}


export default ProductListItem

const styles = StyleSheet.create({
  item: {
    width: '48%',
    backgroundColor: 'white',
    marginVertical: 8,
    borderRadius: 10,
    overflow: 'hidden',
  },
  itemImageContainer: {
    borderRadius: 10,
    width: '100%',
    height: 150,
  },
  itemImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  itemTextContainer: {
    padding:8,
    alignItems: 'flex-start',
    gap: 4
  },
  textTitle: {
    fontSize: 16,
    color: '#888',
  },
  textPrice: {
    fontSize: 14,
    fontWeight: 'bold'
  }
});
