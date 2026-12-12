import palette from '../../brand/colors/palette.json' with { type: 'json' };

export function PrinterArt({
  opening = 0,
  paper = false,
}: {
  opening?: number;
  paper?: boolean;
}) {
  const trayDrop = opening * 96;
  const sheetDrop = opening * 34;
  return (
    <svg
      viewBox="0 0 720 480"
      width="100%"
      height="100%"
      role="img"
      aria-label={
        paper
          ? 'Impressora com uma pilha de papel na bandeja aberta'
          : 'Impressora de mesa'
      }
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <ellipse
        cx="361"
        cy="421"
        rx="306"
        ry="26"
        fill={palette.ink}
        opacity=".16"
      />
      <g stroke={palette.ink} strokeWidth="8">
        <path
          d="M106 129 160 65Q169 55 189 55H536Q555 55 566 67L620 129 663 156V335Q663 363 637 372L585 391H130Z"
          fill="#989389"
        />
        <path
          d="M117 129 166 71Q174 61 192 61H533Q551 61 558 71L610 128Z"
          fill="#E8E2D5"
        />
        <path d="M215 89H505L528 112H191Z" fill="#C9C1B2" strokeWidth="4" />
        <path d="M238 99H481" stroke="#999286" strokeWidth="4" />
        <rect x="68" y="126" width="548" height="264" rx="36" fill="#CBC5B8" />
        <path d="M69 192H613" fill="none" strokeWidth="6" />
        <path
          d="M94 151Q104 144 119 144H583"
          fill="none"
          stroke="#F3EEE2"
          strokeWidth="5"
        />
        <rect
          x="105"
          y="149"
          width="74"
          height="29"
          rx="9"
          fill={palette.ink}
          stroke="none"
        />
        <circle
          cx="130"
          cy="163.5"
          r="6"
          fill={palette.primary}
          stroke="none"
        />
        <path d="M145 164H161" stroke="#D6D0C0" strokeWidth="4" />
        <path d="M552 162h29M552 174h22" stroke="#928B80" strokeWidth="4" />
        <rect x="151" y="225" width="381" height="113" rx="13" fill="#34312D" />
        <path d="M168 245H516" stroke="#565049" strokeWidth="6" />
        <path
          d={`M155 277H528L${528 + 23 * opening} ${337 + trayDrop}H${155 - 23 * opening}Z`}
          fill={opening ? '#9B9386' : '#C3BCAD'}
        />
        {paper && (
          <g transform={`translate(0 ${sheetDrop})`}>
            <path
              d="M188 258H482L505 319Q507 325 500 328H182Q176 326 177 320Z"
              fill="#E0DBCC"
              strokeWidth="5"
            />
            <path
              d="M190 250H477L497 312H180Z"
              fill={palette.white}
              strokeWidth="5"
            />
            <path
              d="M188 319H492M196 324H489M209 307H483"
              stroke="#A9A295"
              strokeWidth="2.8"
            />
            <path d="M222 266H444" stroke={palette.paper} strokeWidth="3" />
          </g>
        )}
        <path
          d={`M${155 - 23 * opening} ${337 + trayDrop}H${528 + 23 * opening}L${527 + 15 * opening} ${357 + trayDrop}H${156 - 15 * opening}Z`}
          fill={opening ? '#625D54' : '#B0A99A'}
        />
        <path
          d={`M303 ${346 + trayDrop}H381`}
          stroke={opening ? '#A89F90' : '#7A7468'}
          strokeWidth="5"
        />
      </g>
    </svg>
  );
}
