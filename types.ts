
export interface NewsItem {
  id: string;
  title: string;
  description: string;
  image: string;
  date: string;
  category: string;
  content?: string;
  url?: string;
  price?: number;
  locationName?: string;
  eventDateStart?: string;
  photos?: string[];
  isBreaking?: boolean;
  isLive?: boolean;
}

export interface AppConfig {
  meta: {
    name: string;
    design: {
      general: {
        backgroundColor: string;
        buttonColor: string;
        buttonText: string;
        isRTL: boolean;
      };
      navBar: {
        backgroundColor: string;
        tintColor: string;
      };
    };
    navigation: {
      menus: any[];
    };
  };
}

export type TabType = 'News' | 'Categories' | 'Read later' | 'Profile';
