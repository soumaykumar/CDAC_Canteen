import Thali from "../assets/images/thali.jpg";
import Rajma from "../assets/images/rajma.jpg";
import Samosa from "../assets/images/samosa.jpg";
import Sandwich from "../assets/images/sandwhich.jpg";
import MasalaChai from "../assets/images/masala_chai.jpg";
import FilterCoffee from "../assets/images/filter_coffee.jpg";
import DaalChawal from "../assets/images/Daal_Chawal.jpg";
import AlooParatha from "../assets/images/Aloo_paratha.jpg";
import VegMaggi from "../assets/images/veg_maggi.jpg";
import HotChoc from "../assets/images/hot_choc.jpg";
import DefaultFood from "../assets/images/food.jpg";

export const FOOD_IMAGE_MAP = {
  thali: Thali,
  rajma: Rajma,
  samosa: Samosa,
  sandwich: Sandwich,
  masala_chai: MasalaChai,
  filter_coffee: FilterCoffee,
  daal_chawal: DaalChawal,
  aloo_paratha: AlooParatha,
  veg_maggi: VegMaggi,
  hot_choc: HotChoc,
  food: DefaultFood,
};

export const FOOD_IMAGE_OPTIONS = [
  { key: "thali", label: "Veg Thali" },
  { key: "rajma", label: "Rajma Chawal" },
  { key: "samosa", label: "Samosa" },
  { key: "sandwich", label: "Veg Sandwich" },
  { key: "masala_chai", label: "Masala Chai" },
  { key: "filter_coffee", label: "Filter Coffee" },
  { key: "daal_chawal", label: "Daal Chawal" },
  { key: "aloo_paratha", label: "Aloo Paratha" },
  { key: "veg_maggi", label: "Veg Maggi" },
  { key: "hot_choc", label: "Hot Chocolate" },
  { key: "food", label: "General Canteen Food" },
];

export function resolveFoodImage(imageKey) {
  if (!imageKey) return DefaultFood;
  if (imageKey.startsWith("http://") || imageKey.startsWith("https://")) {
    return imageKey;
  }
  return FOOD_IMAGE_MAP[imageKey] || DefaultFood;
}

export { DefaultFood, Thali, MasalaChai, Samosa, Sandwich };
