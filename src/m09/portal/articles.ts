// A mesma edição alimenta a leitura no portal e as prévias de compartilhamento.
export type Article = {
  slug: string
  category: string
  title: string
  description: string
  image: 'blog-compra-imovel' | 'blog-bairros-familias' | 'blog-valorizar-imovel'
  date: string
  opening: string
  sections: [string, string][]
  checklist: string[]
  sources?: [string, string][]
  next: [string, string]
}

export const articles: Article[] = [
  {
    slug: 'guia-completo-comprar-imovel-zona-leste',
    category: 'Guia de compra',
    title: 'Como comprar um imóvel na Zona Leste de São Paulo',
    description:
      'Da primeira conta à entrega das chaves, veja o que conferir em cada etapa e quais perguntas levar para a visita.',
    image: 'blog-compra-imovel',
    date: '2024-03-15',
    opening:
      'Você encontrou um apartamento com a planta certa e uma parcela que parece caber no orçamento. Mas quanto vai sobrar no mês da mudança? Antes de marcar a visita, vale colocar a compra inteira no papel.',
    sections: [
      [
        'Separe a entrada da reserva',
        'Anote quanto você tem disponível hoje. Separe uma reserva para imprevistos e estime o que vai gastar com a mudança e os reparos iniciais. Consulte as despesas de registro e confira na Prefeitura de São Paulo como funciona o imposto de transmissão, o ITBI. Só então decida quanto pode oferecer de entrada.',
      ],
      [
        'Teste a parcela em um mês comum',
        'Some a prestação ao condomínio, ao IPTU e ao custo de transporte. Compare esse total com o que você já paga para morar. Um bom exercício é guardar a diferença durante alguns meses e observar o que precisou mudar na rotina. Se ficar apertado, ajuste o preço de busca ou o prazo para juntar a entrada.',
      ],
      [
        'Faça o trajeto de porta a porta',
        'Se você está entre Tatuapé e Vila Carrão, por exemplo, escolha dois endereços e faça o caminho até o trabalho no seu horário habitual. Inclua a caminhada e o tempo de espera. Na visita, abra as janelas, ouça a rua e observe onde bate o sol. Volte em outro horário se algum detalhe gerar dúvida.',
      ],
      [
        'Compare as propostas na mesma base',
        'Peça simulações para o mesmo preço, entrada e prazo. Confira a evolução das parcelas, os seguros, o índice de correção e o Custo Efetivo Total (CET), que reúne os juros e outras despesas da operação. Guarde as propostas por escrito com suas respectivas datas de validade.',
      ],
      [
        'Confira os documentos antes de assumir compromissos',
        'Organize seus comprovantes de renda e identificação. Solicite a matrícula atualizada do imóvel e confira quem pode vendê-lo, quais pendências existem e a situação do condomínio e do IPTU. Leve dúvidas a um profissional de confiança antes de assinar ou pagar um sinal.',
      ],
      [
        'Combine a entrega das chaves',
        'Registre por escrito o que fica no imóvel, os prazos e o que acontece se o financiamento não sair. Combine uma vistoria de entrega. Com as chaves em mãos, registre as leituras dos medidores, guarde os comprovantes e acompanhe a conclusão do registro.',
      ],
    ],
    checklist: [
      'Reservei dinheiro para despesas e mudança.',
      'Testei o trajeto em horário de pico.',
      'Comparei o CET das propostas.',
      'Conferi documentos e condições da entrega.',
    ],
    sources: [
      [
        'Banco Central · Como comparar o custo do crédito',
        'https://www.bcb.gov.br/meubc/faqs/p/cuidados-na-hora-de-contratar-uma-operacao-de-credito',
      ],
      [
        'Prefeitura de São Paulo · Consulta sobre ITBI',
        'https://prefeitura.sp.gov.br/fazenda/w/servicos/itbi/6278',
      ],
    ],
    next: ['Planejar o primeiro imóvel', '/primeiro-imovel'],
  },
  {
    slug: 'melhores-bairros-zona-leste-familias',
    category: 'Vida de bairro',
    title: 'Cinco bairros da Zona Leste para conhecer em família',
    description:
      'Da escola ao passeio com o cachorro, compare Tatuapé, Anália Franco, Vila Formosa, Vila Carrão e Penha pela rotina de quem vai morar lá.',
    image: 'blog-bairros-familias',
    date: '2024-03-10',
    opening:
      'Pense numa terça-feira de chuva. Uma pessoa precisa chegar ao metrô, outra vai deixar a criança na escola e o cachorro ainda precisa sair. Que endereço facilitaria esse começo de dia? Use o mesmo roteiro em cada bairro para descobrir.',
    sections: [
      [
        'Tatuapé · O caminho até a estação',
        'Se o transporte sobre trilhos faz parte do dia, comece na portaria do prédio e caminhe até a entrada da estação que você usaria. Cronometre as travessias e observe como muda o movimento perto do comércio. Repita na volta, com atenção ao trecho em que costuma carregar compras ou empurrar um carrinho.',
      ],
      [
        'Anália Franco · Uma pausa ao ar livre',
        'Se o Parque CERET entrou na sua lista, descubra por onde a família entraria e faça o caminho a pé. Veja se há sombra e travessias confortáveis. Para quem tem cachorro, vale conferir as regras atualizadas de acesso e procurar também um passeio curto para os dias corridos.',
      ],
      [
        'Vila Formosa · As pequenas compras',
        'Saia do imóvel com uma missão simples, como comprar pão e passar na farmácia. Observe as inclinações, as condições das calçadas e se os horários de funcionamento combinam com os seus. Se alguém da família tem mobilidade reduzida, convide essa pessoa a experimentar o percurso.',
      ],
      [
        'Vila Carrão · A hora da escola',
        'Faça o caminho até a escola perto da entrada ou da saída dos alunos. Observe onde é possível parar, como as pessoas cruzam a rua e quanto tempo leva para seguir ao trabalho. Se depender de ônibus, inclua a espera e confira uma alternativa para a volta.',
      ],
      [
        'Penha · A chegada em casa',
        'Parta do ponto ou da estação que pretende usar e percorra o trecho final até o endereço. Considere subidas, escadas e acessos ao edifício. Uma distância pequena no mapa pode exigir mais esforço quando há uma criança no colo ou sacolas nas mãos.',
      ],
      [
        'Decidam o que vale a troca',
        'Cada pessoa pode escolher uma prioridade e apontar uma dificuldade em cada visita. Para os pets, confira a circulação nas áreas comuns e as possibilidades de instalar telas. Comparem os dois endereços finalistas usando o mesmo dia da semana e a mesma faixa de horário.',
      ],
    ],
    checklist: [
      'Testamos o trajeto até a escola ou o trabalho.',
      'Fizemos uma compra a pé.',
      'Conferimos acessibilidade e regras para pets.',
      'Voltamos em outro horário.',
    ],
    next: ['Explorar o guia de bairros', '/#bairros'],
  },
  {
    slug: 'valorizar-imovel-antes-venda-zona-leste',
    category: 'Guia de venda',
    title: '5 cuidados para valorizar seu imóvel antes da venda',
    description:
      'Escolha os reparos que merecem atenção, prepare os ambientes para as fotos e organize as visitas sem gastar além do planejado.',
    image: 'blog-valorizar-imovel',
    date: '2024-03-05',
    opening:
      'Experimente fazer uma visita à sua própria casa. Comece do lado de fora, toque a campainha e entre devagar. A porta emperra? A primeira coisa que aparece é uma pilha de caixas? O que passou a fazer parte da rotina pode chamar a atenção de quem chega.',
    sections: [
      [
        'Cuide da chegada',
        'Limpe o acesso, teste a fechadura e confira as luzes. Em casa térrea, observe o portão e a fachada a partir da calçada. Em apartamento, consulte o condomínio antes de mexer em elementos externos. Tire uma foto da entrada para perceber detalhes que os olhos já se acostumaram a ignorar.',
      ],
      [
        'Mostre como a cozinha funciona',
        'Libere uma parte da bancada, abra as gavetas e confira as dobradiças. Teste a torneira e procure sinais de vazamento sob a pia. Antes de trocar armários inteiros, peça um orçamento para os reparos pontuais. Registre quais móveis e eletrodomésticos vão permanecer no imóvel.',
      ],
      [
        'Investigue sinais de umidade',
        'No banheiro, verifique ventilação, rejuntes e escoamento. Se houver manchas recorrentes ou cheiro de umidade, procure ajuda técnica para identificar a causa. Guarde comprovantes de reparos e explique ao interessado o que foi resolvido e o que ainda está pendente.',
      ],
      [
        'Escolha onde pintar',
        'Observe as paredes com luz natural. Às vezes uma limpeza cuidadosa e a correção de marcas de uso já melhoram a apresentação do cômodo. Se decidir pintar, teste a cor em uma área pequena e confira o resultado de manhã e à tarde. Resolva infiltrações antes do acabamento.',
      ],
      [
        'Abra espaço para a visita',
        'Deixe uma passagem confortável entre os móveis. Para fotografar, retire documentos, retratos de família e objetos de valor do enquadramento. Abra as cortinas e faça fotos que mostrem como os cômodos se conectam. Evite distorções de lente que deem uma impressão errada das medidas.',
      ],
    ],
    checklist: [
      'Semana 1 · Listei reparos e defini um limite de gastos.',
      'Semana 2 · Conferi a origem dos problemas e os orçamentos.',
      'Semana 3 · Organizei os cômodos e fiz as fotos.',
      'Semana 4 · Preparei a lista do que fica e a agenda de visitas.',
    ],
    next: ['Planejar a venda', '/anuncie-seu-imovel'],
  },
]
export function pageInfo(path: string) {
  if (path === '/scanner')
    return {
      title: 'Simulador de compra de imóvel',
      description:
        'Simule a primeira parcela pelo SAC e compare entrada, custos e renda sem cadastro. Estimativas educativas, sem garantia de crédito.',
      image: articles[0].image,
    }
  if (path === '/blog')
    return {
      title: 'Blog imobiliário da Zona Leste',
      description:
        'Guias para comprar, escolher um bairro e preparar seu imóvel para a venda na Zona Leste de São Paulo.',
      image: articles[1].image,
    }
  return articles.find((a) => path === '/blog/' + a.slug)
}
