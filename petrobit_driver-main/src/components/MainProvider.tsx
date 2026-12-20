import { createContext, Dispatch, SetStateAction, useContext } from "react";
export type ProductsContent = {
  isLoading: number;
  setIsLoading: Dispatch<SetStateAction<number>>;
  lang: string;
  setLang: Dispatch<SetStateAction<string>>;
};
export const HomeStateContext = createContext<ProductsContent>({
  isLoading: 0,
  setIsLoading: () => {},
  lang: "en",
  setLang: () => {},
});

export const useHomeContext = () => useContext(HomeStateContext);
