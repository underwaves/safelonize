import { useContext } from 'react';
import { ShopDataContext } from './shopDataContextDef';

export const useShopData = () => {
  const context = useContext(ShopDataContext);
  if (!context) {
    throw new Error('useShopData must be used within a ShopDataProvider');
  }
  return context;
};
