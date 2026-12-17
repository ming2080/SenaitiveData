import { FEATURES, FeatureItem, LayerName, LAYER_ORDER } from './featureRegistry';

export interface MenuL3Node {
  id: string;
  label: string;
  feature: FeatureItem;
}

export interface MenuL2Node {
  id: string;
  label: string;
  /** Non-null when this L2 is a standalone leaf page (no L3 children) */
  feature?: FeatureItem;
  /** Non-empty when this L2 is a group containing L3 menu items */
  children: MenuL3Node[];
}

export interface MenuL1Node {
  id: string;
  label: string;
  layer: LayerName;
  leafCount: number;
  children: MenuL2Node[];
}

export function buildMenuTree(excludeLogin = true): MenuL1Node[] {
  const l1Map = new Map<string, MenuL1Node>();
  const l1List: MenuL1Node[] = [];

  for (const item of FEATURES) {
    if (excludeLogin && item.seq === 67) continue;

    let l1Node = l1Map.get(item.l1);
    if (!l1Node) {
      l1Node = {
        id: `l1-${l1List.length + 1}`,
        label: item.l1,
        layer: item.layer,
        leafCount: 0,
        children: [],
      };
      l1Map.set(item.l1, l1Node);
      l1List.push(l1Node);
    }

    let l2Node = l1Node.children.find((c) => c.label === item.l2);
    if (!l2Node) {
      l2Node = {
        id: `${l1Node.id}-l2-${l1Node.children.length + 1}`,
        label: item.l2,
        children: [],
      };
      l1Node.children.push(l2Node);
    }

    if (item.l3) {
      l2Node.children.push({
        id: item.id,
        label: item.l3,
        feature: item,
      });
    } else {
      l2Node.feature = item;
    }

    l1Node.leafCount += 1;
  }

  return l1List;
}

export const MENU_TREE: MenuL1Node[] = buildMenuTree(false);

export const FEATURE_BY_ID: Map<string, FeatureItem> = new Map(
  FEATURES.map((f) => [f.id, f])
);

export const FEATURE_BY_SEQ: Map<number, FeatureItem> = new Map(
  FEATURES.map((f) => [f.seq, f])
);

export function getLayerStats() {
  return LAYER_ORDER.map((layer) => {
    const modules = MENU_TREE.filter((m) => m.layer === layer);
    const totalPoints = FEATURES.filter((f) => f.layer === layer).length;
    return { layer, moduleCount: modules.length, totalPoints };
  });
}
