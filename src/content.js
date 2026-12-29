// Textos y datos originales de Vesperalia.
export const ORDERS={1:{n:'Orden de la Brasa',c:'#c4512a',g:'#7a2f1c',t:'#d98a3a',m:'Quien enciende, cuida.'},2:{n:'Orden de la Marea',c:'#2d7f96',g:'#1f4f60',t:'#79c8d8',m:'Todo vuelve, si sabes escuchar.'},3:{n:'Orden de la Bruma',c:'#8268b8',g:'#43346c',t:'#b9a4e8',m:'Lo que no se ve también suena.'}};
export const BOOKS={
 poema:['Cuaderno del Primer Director','Cuatro faroles duermen al fondo de la biblioteca, y solo despiertan en orden:\n\nLa LLAVE abre la noche,\nel PEZ cruza la marea,\nla TORRE cuenta las horas\ny la LUNA las olvida.\n\n(Al margen: «Con Albor basta. Si te equivocas, vuelven a dormirse. Como mis alumnos.»)'],
 cerrojos:['Tratado de cerrojos','«Un cerrojo no está cerrado: está desafinado.»\n\nEste es el libro que Fausto Lirón perdió en la galería alta. Llévaselo a su mostrador.'],
 alquimia:['Recetario de Nerea, página 12','Filtro de pies ligeros\n\n1.º  un pétalo solar\n2.º  una concha de eco\n3.º  un puñado de musgo violeta\n\nEchar en el gran caldero en ese orden exacto y remover con la batuta hasta que cante.'],
 historia:['Breve historia del Conservatorio','Vesperalia se levantó donde el eco tardaba más en morir. Sus fundadores no buscaban poder, sino afinación: creían que el mundo es una orquesta que ha olvidado su partitura.\n\nPor eso aquí nadie lanza hechizos. Aquí se dirigen.'],
 criaturas:['Fauna que brilla','FAROLILLOS: bolas de plumón con un farol en la antena. Siguen cualquier luz amable.\n\nVELARIOS: ciervos de alas vegetales. Tímidos. Les pierde la fruta.\n\nMEDUSAS DE LUZ: comen conversaciones. Por eso flotan sobre el refectorio.']};
export const STAGES=['Habla con la directora Ilda Quensal en la Rotonda','Elige tu orden: toca uno de los tres braseros de la Rotonda','Asiste a la clase de Resonancia del maestro Bastián Tollo','Encuentra las tres notas perdidas','Lleva las notas al Observatorio Mayor (torre noroeste, piso alto)','Vesperalia vuelve a sonar. Explora con libertad'];
export const LESSON=[
 ['pluma','Primero, Pluma. Traza una U y apunta a una de esas esferas. Sostenla en el aire un par de segundos.'],
 ['anzuelo','¡Flota! Ahora Anzuelo: un pico hacia la izquierda. Pesca la campanilla de mi mesa desde donde estás.'],
 ['campana','Buenos reflejos. Campana: traza un círculo. El autómata va a lanzarte orbes; devuélvele uno.'],
 ['desate','¡Eso ha sonado bien! Ahora Desate, una Z. Quítale la lanza al autómata.'],
 ['calma','Pobre hierro. Termina con Calma, un tejadito: ∧. Que descanse.']];
export const NOTES={bib:'Nota de la Biblioteca',cri:'Nota de la Cripta',bos:'Nota del Bosque'};
export const SHOPS={batutas:{who:'Rosalba Trino',items:[['batuta',0,'Batuta de nogal',{k:0,c:'#8a5a3a'}],['batuta',25,'Batuta de cobre viejo',{k:1}],['batuta',40,'Batuta de hueso de luna',{k:2}],['cristal',8,'Cristal cantor',{}]]},capas:{who:'Ezequiel Borla',items:[['capa',20,'Guantes de brasa',{c:'#8f3f26'}],['capa',20,'Guantes de marea',{c:'#1f6a7e'}],['capa',20,'Guantes de bruma',{c:'#5a4590'}],['capa',35,'Guantes de aurora',{c:'#d8c890'}]]},golosinas:{who:'Pomba Arrope',items:[['dulce',3,'Caramelo de brisa',{}],['fruta',2,'Manzana roja',{}],['frasco',15,'Filtro de pies ligeros',{c:'#59c98a',potion:1}],['campanilla',10,'Campanilla de bolsillo',{}]]}};
export const REACT={albor:['Qué luz tan limpia.','¡Eh, mis ojos!'],pluma:['¡Bájame, que tengo vértigo!','Uy. Uy, uy, uy.'],anzuelo:['No soy un pez, gracias.','¡Oye! Con hablarme bastaba.'],desate:['¡Mis apuntes!','Menos mal que hoy no llevo sombrero.'],calma:['Qué… sueño… más…','Cinco minutitos…'],llave:['Yo no tengo cerradura. Creo.','Je, eso hace cosquillas.']};

// batutas: 0 a 2 se compran en la aldea; 3 a 6 salen del taller de la estación
export const BT=[{n:'Nogal',de:'nogal'},{n:'Cobre viejo',de:'cobre viejo'},{n:'Hueso de luna',de:'hueso de luna'},
 {n:'Almendro',de:'almendro en flor',nota:'La',t:'cálido',f:'te recuperas antes de los golpes',hz:220,c:[1,.62,.66],g:'#ffb3b8'},
 {n:'Tejo',de:'tejo viejo',nota:'Re',t:'paciente',f:'entiende mejor los trazos que dibujas',hz:146.8,c:[.45,1,.55],g:'#8dff9a'},
 {n:'Abedul',de:'abedul de nieve',nota:'Mi',t:'claro',f:'descansa menos entre conjuro y conjuro',hz:329.6,c:[.55,.85,1],g:'#a8dcff'},
 {n:'Ébano',de:'ébano y latón',nota:'Sol',t:'testarudo',f:'tu Campana te protege más tiempo',hz:98,c:[1,.72,.25],g:'#ffc24a'}];
