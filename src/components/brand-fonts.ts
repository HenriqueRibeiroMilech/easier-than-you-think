import { useEffect, useState } from 'react';
import { staticFile, useDelayRender } from 'remotion';
import { brandFonts } from './brand-media.ts';

let loadedFonts: Promise<void[]> | undefined;

export function useBrandFonts() {
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender('Loading brand fonts'));

  useEffect(() => {
    loadedFonts ??= Promise.all(
      brandFonts.map(async ({ family, path, weight, style }) => {
        const source = `url("${staticFile(path)}") format("truetype")`;
        const font = await new FontFace(family, source, {
          weight,
          style,
        })
          .load()
          .catch((cause: unknown) => {
            throw new Error(
              `Falha ao carregar a fonte "${family}" de "${path}".`,
              { cause },
            );
          });
        document.fonts.add(font);
      }),
    );

    void loadedFonts.then(() => continueRender(handle), cancelRender);
  }, [cancelRender, continueRender, handle]);
}
