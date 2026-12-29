import { CATEGORY_META, getTransform } from '@typa/engine';

export function getTransformerMeta(transformId: string) {
  const transform = transformId !== 'calculator' ? getTransform(transformId) : null;
  const category = transform?.category ?? 'Math';
  const { color, iconPath } = CATEGORY_META[category];
  if (transformId === 'calculator') {
    return {
      transformName: 'Calculator',
      color: '#bd96ed',
      iconPath: 'M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM4 9h16M8 13h.2M12 13h.2M16 13h.2M8 17h.2M12 17h.2M16 17h.2',
    };
  }
  if (transformId === 'timestamp-to-date' || transformId === 'date-to-timestamp') {
    return { transformName: transform?.name ?? transformId, color: '#58c7a8', iconPath: 'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M12 6v6l4 2' };
  }
  return { transformName: transform?.name ?? transformId, color, iconPath };
}
