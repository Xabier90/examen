const pc = require('picocolors');
const express = require('express');
const fs = require('node:fs');

const port = 4567;
const app = express();

const juegos = require('./BBDD/juegos.json');
const compras = require('./BBDD/compras.json');


app.use(express.json());

app.use((req,res,next)=>{
    res.on('finish', ()=>{
        const m = req.method;
        const url = req.url;
        const status = res.statusCode;

        if(status<400){
            console.log(pc.green(`Metodo: ${m} // URL: ${url} // Código de estado: ${status}`));
        }
        else{
            console.log(pc.red(`Metodo: ${m} // URL: ${url} // Código de estado: ${status}`));
        }
    });
    next();
});

app.get('/api/juegos', (req,res)=>{
    res.status(200).json(juegos);
});

app.get('/api/juegos/:id', (req,res)=>{
    const id = Number(req.params.id);
    const juego = juegos.find(j=> j.id === id);

    if(!juego){
        return res.status(404).json({error:'El juego no se ha encontrado.'});
    }

    res.status(200).json(juego);
});


app.post('/api/juegos', (req,res)=>{
   
    const nuevoJuego = {
        id: req.body(juegos.length + 1),
        titulo: req.body.titulo,
        desarrollador: req.body.desarrollador,
        anio: req.body.anio,
        genero: req.body.genero,
        precio: req.body.precio,
        retirado: false,
        copiasVendidas: 0
    }

    juegos.push(nuevoJuego);

    fs.writeFileSync('./BBDD/juegos.json', JSON.stringify(juegos, null, 2));

    res.status(201).json(nuevoJuego);
});

app.put('/api/juegos/:id', (req,res)=>{
    const id = Number(req.params.id);
    const index = juegos.findIndex(j=> j.id === id);

    juegos[index]={
        id: juegos[index].id,
        titulo: req.body.titulo || juegos[index].titulo,
        desarrollador: req.body.desarrollador || juegos[index].desarrollador,
        anio: req.body.anio || juegos[index].anio,
        genero: req.body.genero || juegos[index].genero,
        precio: req.body.precio || juegos[index].precio,
        retirado: juegos[index].retirado,
        copiasVendidas: juegos[index].copiasVendidas
    }

    if(index === -1){
        res.status(404).json({error: 'juego no encontrado'});
    }

    fs.writeFileSync('./BBDD/juegos.json', JSON.stringify(juegos, null, 2));

    res.status(200).json(juegos[index]);
});

app.delete('/api/juegos/:id', (req,res)=>{
    const id = Number(req.params.id);
    const juego = juegos.find(j=> j.id === id);

    if(!juego){
        res.status(404).json({error:'juego no encontrado.'});
    }

    juegos.splice(1, 1);

    fs.writeFileSync('./BBDD/juegos.json', JSON.stringify(juegos, null, 2));

    res.status(200).json(juegos);
});

app.delete('/api/juegos/titulo/:titulo', (req,res)=>{
    const titulo = String(req.params.titulo);
    const juego = juegos.find(j=> j.titulo === titulo);

    if(!juego){
        res.status(404).json({error:'juego no encontrado.'});
    }

    juegos.splice(1, 1);

    fs.writeFileSync('./BBDD/juegos.json', JSON.stringify(juegos, null, 2));

    res.status(200).json(juegos);
});

app.get('/api/compras', (req,res)=>{
    res.status(200).json(compras);
});

app.get('/api/compras/:titulo', (req,res) => {
    const titulo = String(req.params.titulo);
    const juego = juegos.find(j=> j.titulo === titulo);

    if(!juego){
        return res.status(404).json({error:'El juego no se ha encontrado.'});
    }

    res.status(200).json(juego);
});

app.post('/api/compras', (req,res)=>{
   const codigoNuevo = 'C'+String(compras.length + 1).padStart(3,'0')
    const nuevaCompra = {
        id: req.body.codigoNuevo,
        codigo: req.body.codigo,
        juegoId: req.body.juegoId,
        usuario: req.body.usuario,
        fecha: req.body.fecha,
        estado: 'Activa',
        
    }

    if(!nuevaCompra.juegoId){
        res.status(404).json({error:'no se encuentra ese juego.'});
    }

    if(juegos.retirado === true){
        res.status(409).json({error:'conflicto el juego está retirado.'});
    }
    if(compras.estado === 'Activa'){
        res.status(409).json({error:'Conflicto el estado está Activa.'});
    }



    juegos.push(nuevaCompra);

    fs.writeFileSync('./BBDD/compras.json', JSON.stringify(compras, null, 2));
    fs.writeFileSync('./BBDD/juegos.json', JSON.stringify(juegos, null, 2));

    res.status(201).json(nuevaCompra);
});

app.put('/api/compras/:codigo/reembolsar', (req,res)=>{

    const codigo = String(req.params.codigo);
    const index = compras.findIndex(j=> j.codigo === codigo);

    compras[index]={
        codigo: juegos[index].id,
        juegoId: juegos[index].titulo,
        fecha: juegos[index].desarrollador,
        estado: req.body.anio || juegos[index].anio,
        
    }

    if(index === -1){
        res.status(404).json({error: 'juego no encontrado'});
    }

    else if(compras[index].estado === "Reembolsada"){
        res.status(409).json({error: 'Esta compra ya se ha Reembolsado.'});
    }
    else{
        compras[index].estado === "Reembolsada"
    }
    fs.writeFileSync('./BBDD/juegos.json', JSON.stringify(juegos, null, 2));

    res.status(200).json(juegos[index]);
});






app.use((req,res)=>{
    res.status(404).send('<h1>ERROR 404</h1><h2>Página no encontrada</h2>')
})

app.listen(port,()=>{
    console.log(`El servidor está escuchando en: ${port}`)
});