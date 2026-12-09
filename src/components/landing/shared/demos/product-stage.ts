import { FAMILY_STAGE } from "@/components/landing/shared/family/stage";
import "./product-stage.css";

export const PRODUCT_STAGE = {
  ...FAMILY_STAGE,
  width: 720,
  height: 460,
  compact: { below: 560, width: 358, height: 360 },
} as const;
