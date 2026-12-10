# Diretrizes tipográficas

| Família | Aplicação                                | Arquivos locais                          |
| ------- | ---------------------------------------- | ---------------------------------------- |
| Bangers | Títulos, thumbnails e reações curtas     | Regular 400                              |
| Inter   | Legendas, textos explicativos e gráficos | Variável normal e itálica, pesos 100–900 |
| Kalam   | Anotações manuscritas e comentários      | Light 300, Regular 400 e Bold 700        |

Use Bangers para frases curtas e confira a leitura em tamanho de thumbnail. Use Inter em blocos com mais informação, rótulos, eixos e valores. Use Kalam em trechos breves, como observações ao lado de um diagrama ou comentários do pato. Ajuste tamanho, espaçamento e quebra de linha a cada idioma.

## Origem e licenças

Os seis arquivos TTF foram obtidos do repositório oficial `google/fonts` na revisão `1179807583d55291a13604e30b6affd988d08bb4`. Cada pasta preserva a licença SIL Open Font License 1.1 (`OFL.txt`) fornecida com a família. Os caminhos para os arquivos locais estão no [manifesto](../manifest.json).

- **Bangers** — [origem oficial](https://github.com/google/fonts/tree/1179807583d55291a13604e30b6affd988d08bb4/ofl/bangers) e [licença local](bangers/OFL.txt).
- **Inter** — [origem oficial](https://github.com/google/fonts/tree/1179807583d55291a13604e30b6affd988d08bb4/ofl/inter) e [licença local](inter/OFL.txt).
- **Kalam** — [origem oficial](https://github.com/google/fonts/tree/1179807583d55291a13604e30b6affd988d08bb4/ofl/kalam) e [licença local](kalam/OFL.txt).

Para restaurar uma família, baixe os TTF indicados no manifesto e o respectivo `OFL.txt` da revisão acima. Coloque-os na pasta da família, preservando os nomes originais. O projeto pode referenciar os arquivos locais em Windows e macOS.

## Cobertura dos três idiomas

O mapa de caracteres de cada um dos seis TTF foi verificado. Todos contêm os 95 caracteres ASCII imprimíveis e 40 caracteres adicionais, incluindo as vogais acentuadas e a cedilha do português, o `ñ`, o `ü`, os sinais `¿` e `¡` do espanhol, maiúsculas acentuadas, aspas curvas, travessões, reticências e o símbolo do euro.

Ao preparar texto para renderização, normalize-o em Unicode NFC. As variantes de Kalam contêm as letras acentuadas pré-compostas e carecem de marcas combinantes como os acentos agudo e circunflexo e a cedilha isolada.
