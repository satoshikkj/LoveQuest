'use strict';
// All chapter definitions remain data-driven. The first five retain V4 order.
const campaignNames=['Nossa História','Um Natal com Você','Mais um Ano ao Seu Lado'];
const locales=[
['Vila das Flores','Jardim das Lembranças','Lago dos Desejos','Cafeteria','Floresta Encantada','Ponte dos Sentimentos','Praia ao Pôr do Sol','Casa do Casal','Campo de Flores','Mirante das Estrelas'],
['Vila do Pinhal','Estufa Decorada','Lago Congelado','Chalé da Lareira','Floresta Congelada','Praça Iluminada','Oficina de Presentes','Mercado de Natal','Campo Nevado','Chalé das Memórias'],
['Porto de Luar','Jardim dos Desejos','Praia Noturna','Café da Virada','Campo de Lanternas','Ponte Iluminada','Festival da Meia-Noite','Praça das Promessas','Mirante da Contagem','Casa dos Sonhos']
];
const roomNames=[['Cafeteria','Casa do Casal','Estufa das Flores'],['Chalé da Lareira','Oficina de Presentes','Mercado de Natal','Refúgio de inverno'],['Café da Virada','Casa dos Sonhos','Oficina de Lanternas','Pavilhão do Festival','Quarto das Memórias']];
const missionNames=[
['Corações perdidos','Jardim para dois','A guardiã das memórias','Carta a caminho','O nosso mirante','Receita de carinho','Lago dos desejos','Fotografia em pedaços','Caça às lembranças','Um futuro a dois'],
['Presentes desaparecidos','Decorando o pinhal','O segredo do carteiro','Cartinha de Natal','A estrela no alto','Biscoitos de inverno','A flor da estufa','O presente reconstruído','Boneco de neve','A ceia de Natal'],
['Estrelas da virada','Lanternas de desejos','O guardião do tempo','Carta para o futuro','Relógio da meia-noite','Preparando o festival','Doze meses de nós','Memórias em pedaços','Dança das lanternas','Mais um ano juntos']
];
const missionText=[
['Há quatro pequenos corações espalhados pela vila.','Encontre os três canteiros e cuide deles.','Converse com Lina e descubra o significado das memórias.','Leve a carta até a caixa de correio.','Visite o mirante onde tudo começou.','Entre na cafeteria e prepare uma receita na ordem certa.','Vá até a margem do lago e pesque uma lembrança.','Reconstrua a fotografia perdida, colocando as peças em ordem.','Encontre três baús escondidos pela vila.','Escreva um desejo para o futuro no mirante.'],
['Encontre quatro presentes esquecidos na neve.','Decore os três pinheiros com luzes.','Converse com Noel e responda ao seu enigma.','Entregue uma carta especial na caixa de correio.','Visite a árvore da praça.','Prepare biscoitos no chalé: escolha os ingredientes na ordem certa.','Cuide das plantas especiais que cresceram na neve.','Monte o presente perdido na oficina.','Reúna três partes do boneco de neve.','Prepare a ceia e deixe um desejo para o próximo Natal.'],
['Encontre quatro estrelas da virada.','Acenda as três lanternas da vila.','Descubra o segredo do guardião do tempo.','Envie uma carta para o futuro.','Visite o relógio da meia-noite.','Prepare as luzes do café para o festival.','Recupere as doze lembranças dos meses.','Organize os fragmentos de uma fotografia do ano.','Dance seguindo a sequência de luzes.','Escreva uma promessa e contemple a virada.']
];
const rewardNames=[
['Corações','Flores','Cristal','Carta','Chave','Biscoito','Lembrança do lago','Fotografia','Presente','Promessa'],
['Presentes','Enfeites','Cristal','Carta','Chave','Biscoitos','Flores','Fotografia','Boneco','Promessa'],
['Estrelas','Lanternas','Cristal','Carta','Chave','Luzes','Doze lembranças','Fotografia','Medalha de dança','Promessa']
];
const journalText=[
['A jornada começa em pequenos gestos.','Cuidar de algo junto é fazer uma promessa.','Nem toda lembrança precisa de uma fotografia.','Às vezes, as palavras certas chegam no momento certo.','Este lugar pertence aos dois.','Os melhores dias têm cheiros e sabores.','O silêncio também é uma forma de companhia.','Cada fragmento guarda um pedaço da nossa história.','O que parece perdido pode ser encontrado.','Ainda temos tanto para viver.'],
['O frio fica menor quando se tem companhia.','Uma luz acesa pode aquecer uma casa inteira.','O melhor presente não cabe em uma caixa.','Esta carta viaja com o coração.','Que a nossa estrela nunca se apague.','O cheiro de biscoitos anuncia um novo abraço.','Até no inverno existe espaço para flores.','Cada peça conta um pedacinho da nossa história.','Construímos algo juntos, mesmo com as mãos frias.','Que sempre tenhamos um Natal para lembrar.'],
['Cada estrela marca um dia que valeu a pena.','Acenda uma luz para cada sonho.','O tempo passa, a nossa história fica.','O futuro começa com o que escrevemos hoje.','O relógio não mede o que sentimos.','Vamos preparar a festa sem pressa.','Doze meses, infinitas lembranças.','O ano foi feito de muitos pequenos instantes.','Dançar juntos é esquecer o relógio.','Que o próximo ano nos encontre lado a lado.']
];
const roomsEntry=()=>maps[world].homes.map(([x,y],i)=>({pos:[x+34,y+70],id:'room'+i,name:roomNames[world][i]||'Casa da Vila'}));
const exteriorPOI=()=>{let m=maps[world];return [[320,245],m.acts[0],[m.pond[0]+m.pond[2]/2,m.pond[1]-14],[m.homes[0][0]+34,m.homes[0][1]+70],[100,400],[320,355],[420,410],[m.homes[1][0]+34,m.homes[1][1]+70],[220,375],m.final].map((p,i)=>({name:locales[world][i],pos:p})).concat(districtActivities[world].map(a=>({name:a.title,pos:a.pos})),roomsEntry().filter((e,i)=>i>=2).map(e=>({name:e.name,pos:e.pos})))};
const extraSpots=[
[[95,195],[222,375],[410,410]],
[[70,225],[225,390],[560,430]],
[[88,220],[230,390],[397,370]]
];
const twelve=[[112,200],[215,215],[285,287],[358,292],[411,209],[547,235],[185,285],[400,346],[225,350],[320,398],[156,372],[550,125]];
function missionDefinition(w,k){let m=maps[w];return [
{kind:'collect',spots:m.collect},{kind:'tend',spots:m.acts},{kind:'quiz',spots:[m.npc]},{kind:'deliver',spots:[m.mail]},{kind:'visit',spots:[m.final]},
{kind:'recipe',room:'room0',spots:[[300,195]]},
w===0?{kind:'fish',spots:[[m.pond[0]+m.pond[2]/2,m.pond[1]-13]]}:w===1?{kind:'tend',spots:[[177,281],[405,294],[357,365]]}:{kind:'collect',spots:twelve},
{kind:'puzzle',room:'room1',spots:[[300,195]]},
w===2?{kind:'dance',spots:[[320,355]]}:{kind:'collect',spots:extraSpots[w]},
{kind:'promise',spots:[m.final]}
][k]}
const recipeNames=[['Farinha','Leite','Frutas','Mel'],['Farinha','Manteiga','Açúcar','Canela'],['Lanternas','Fitas','Flores','Estrelas']];
const recipeTitle=['Receita do café','Biscoitos de Natal','Preparação do festival'];
const chapterLabel=(w,k)=>missionNames[w][k]||'Campanha concluída';
