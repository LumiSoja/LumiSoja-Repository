# 🌱 LumiSoja

Sistema de monitoramento IoT para análise de luminosidade em plantações de soja, voltado ao apoio à tomada de decisão no agronegócio.

---

## 📖 Sobre o Projeto

A soja é uma das principais culturas agrícolas brasileiras, e o seu desenvolvimento está diretamente relacionado à incidência de radiação solar. Em propriedades extensas, o acompanhamento exclusivamente visual não consegue captar variações de luminosidade entre diferentes regiões da lavoura ao longo do dia.

O **LumiSoja** é um projeto acadêmico desenvolvido na **São Paulo Tech School (SPTech)** que integra hardware, aquisição de dados, banco de dados relacional e aplicação web. A plataforma coleta medições de luminosidade em **lux** por setor da fazenda (`Norte`, `Sul`, `Leste` e `Oeste`) e as transforma em informações estruturadas para apoiar a análise operacional do produtor rural.

> **Importante:** O LumiSoja é uma ferramenta de apoio à decisão baseada em telemetria. O monitoramento fornece registros para análise, mas não substitui avaliação agronômica nem representa garantia isolada de aumento de produtividade.

---

## 🎯 Funcionalidades Principais

- **Captação de Luminosidade (IoT):** Leitura contínua de luminosidade em `lux` por meio de sensores LDR conectados a um microcontrolador Arduino Uno R3.
- **Aquisição de Dados (`DatAcquIno`):** Serviço em Node.js responsável por ler os dados via porta serial, tratá-los e persistir os registros no banco de dados.
- **Armazenamento Estruturado:** Banco de dados relacional MySQL com rastreabilidade de empresas, fazendas, endereços, sensores, leituras históricas, contatos e controle de acesso por perfil.
- **Dashboard Web:** Interface para acompanhamento por fazenda e setor (`Norte`, `Sul`, `Leste`, `Oeste`), visualização de indicadores, status dos sensores (diferenciando leitura `0 lux` de falha de comunicação / `Sem Leitura`) e gráficos históricos.
- **Simulador Financeiro (Demonstrativo):** Ferramenta web para comparação de cenários estimados com e sem monitoramento, baseada em premissas configuráveis (sem caráter de previsão garantida de faturamento).

---

## 🏗️ Arquitetura e Fluxo de Dados

```text
Sensor LDR ──► Arduino Uno R3 ──► API Node.js (DatAcquIno) ──► MySQL (VM Linux) ──► Aplicação Web / Dashboard
