/*
    *  ----------------------------------  *
    *  -----  /app.js  --  /app.js  -----  *
    *  ----------------------------------  *
*/


import express from 'express';
import dotenv from 'dotenv';
import OpenAI from 'openai';
import path from 'path';
import { fileURLToPath } from 'url';


/*
    * -----------------------------------------------------------------
    * -----  Servidor Express para publicaciones usando DeepSeek  -----
    * -----------------------------------------------------------------
    * - Sirve frontend estatico.
    * - Expone endpoint POST /api/generate-post.
    * - Publica contenido usando un modelo de DeepSeek.
    * ----------------------------------------------------------------
*/


/*
    *  -----------------------------  *
    *  -----  Configuraciones  -----  *
    *  -----------------------------  *  
*/


/**  -----  Configuracion de variables de entorno con dotenv  ----- */
dotenv.config();


/** -----  `Ruta absoluta del archivo actual`  ----- */
const currentFilePath = fileURLToPath(import.meta.url);

/** -----  `Ruta absoluta del directorio actual`  ----- */
const currentDirPath = path.dirname(currentFilePath);

/** -----  `Ruta absoluta del frontend estatico`  ----- */
const publicDirPath = path.join(currentDirPath, 'public');


/**   -----  `Inicializacion de la aplicacion Express`  ----- */
const app = express();

/**  -----  `Puerto del servidor`  ----- */
const PORT = process.env.PORT || 3000;

/** -----  `Ruta base del proyecto`  ----- */
const base = '/victor-robles-web/08-desarrollo-web-ia-openai-deepseek-javascript-nodejs/08-publicaciones-deepseek';


/**  -----  `Inicializacion del cliente de DeepSeek`  ----- */
const openai = new OpenAI({
    baseURL: "https://api.deepseek.com",   
    apiKey: process.env.DEEPSEEK_API_KEY    
});



/*
    *  -------------------------  *
    *  -----  Middlewares  -----  *
    *  -------------------------  *
*/


//*  -----  Servir Frontend  --  Archivos estaticos desde la carpeta 'public'  -----
app.use(base, express.static(publicDirPath));

//*  -----  Middleware para parsear JSON -----
app.use(express.json());

//*  -----  Middleware para parsear datos URL-encoded -----
app.use(express.urlencoded({ extended: true }));



/*
    *  ----------------------------------  *
    *  -----  Funciones de negocio  -----  *
    *  ----------------------------------  *
    */


/**
 * -----------------------------------------------
 * -----  `getPostDataFromRequest(req)`  -----
 * -----------------------------------------------
 * - Obtiene y normaliza los datos de publicacion desde el body.
 * @param {express.Request} req - Solicitud HTTP de Express
 * @returns {PublicacionRequest} - Datos normalizados para generar la publicacion
 */

const getPostDataFromRequest = (req) => {

    /** @type {PublicacionRequest} - `Solicitud de publicacion recibida` */
    const body = req.body;

    /**  -----  `Preferencias del usuario para la publicacion`  ----- */
    const userPreferences = body?.userPreferences?.trim() || '';

    /**  -----  `Indica si se debe generar una publicacion aleatoria`  ----- */
    const random = body?.random === true;

    /** @type {PublicacionRequest} */
    const publicacion = {
        userPreferences,
        random
    };

    //  -----  Retorna los datos normalizados  -----
    return publicacion;

};



/**
 * --------------------------------------------
 * -----  `validatePostData(data, res)`  -----
 * --------------------------------------------
 * - Valida que la solicitud sea valida: bien con userPreferences no vacio, o bien con random activado.
 * @param {PublicacionRequest} data - Datos a validar
 * @param {express.Response} res - Respuesta HTTP de Express
 * @returns {boolean} - `true` si los datos son validos, `false` en caso contrario
 */

const validatePostData = (data, res) => {

    //  -----  Valida que se generara una publicacion aleatoria o que existan preferencias del usuario  -----
    if (data.random || data.userPreferences)
        return true;

    //  -----  Responde con error 400 si falta el parametro requerido  -----
    res.status(400).json({
        error: 'Falta el parametro: userPreferences o random'
    });

    //  -----  Retorna false para indicar que los datos no son validos  -----
    return false;

};



/**
 * -------------------------------------------
 * -----  `buildPostPrompts(data)`  -----
 * -------------------------------------------
 * - Construye los prompts para el modelo de publicacion usando los datos de la solicitud.
 * - Si `data.random` es true, genera un prompt para una publicacion aleatoria sin preferencias del usuario.
 * @param {PublicacionRequest} data - Datos de publicacion
 * @returns {PublicacionPrompts} - Prompts construidos para el modelo de publicacion
 */

const buildPostPrompts = (data) => {

    /** @type {string} - `Prompt del sistema: define el rol del modelo` */
    const promptSystem = `
        Eres un experto en redes sociales y eres capaz de escribir publicaciones muy creativas.

        El usuario te va a mandar sus preferencias, gustos personales o temáticas de las que suele hablar
        y tú como su asistente experto debes crear un texto para una publicacion de máximo 177 caracteres
        (basados en los gustos del usuario).

        Los textos deben tener un tokque ácido o humoristico, incluso puedes incluir datos curiosos o dibulgativos.

        Alterna el tipo de publicación.

        Las publicaciones no tienen por que cubrir todos los gustos del usuario,
        pueden ser dedicadas a solo uno de esos gustos.

        RECORDATORIO IMPORTANTE: Nunca, Nunca debes generar un texto de las de 177 caracteres.
    `;

    /** @type {string} - `Prompt del usuario: preferencias del usuario o temática aleatoria` */
    const promptUser = data.random
        ? 'Genera una publicación creativa sobre un tema aleatorio que tú elijas. Sorprende al usuario.'
        : `Genera un texto de una de estas temáticas, creativo y diferente: ${data.userPreferences}`;


    /** @type {PublicacionPrompts} */
    const publicacionPrompts = {
        promptSystem,
        promptUser
    };

    //  -----  Retorna los prompts construidos  -----
    return publicacionPrompts;

};



/**
 * ----------------------------------------
 * -----  `generatePost(prompts)`  -----
 * ----------------------------------------
 * @async
 * - Genera una publicacion usando OpenAI.
 * @param {PublicacionPrompts} prompts - Prompts de publicacion
 * @returns {Promise<string>} - Texto generado para la publicacion
 */

const generatePost = async (prompts) => {

    /**  -----  `Respuesta del modelo openai`  ----- */
    const completion = await openai.chat.completions.create({

        //  -----  `Modelo de OpenAI a usar para la publicacion`  -----
        model: 'deepseek-chat',

        //  -----  `Prompts para guiar la publicacion`  -----
        messages: [
            {
                role: 'system',
                content: prompts.promptSystem
            },
            {
                role: 'user',
                content: prompts.promptUser
            }
        ],

        //  -----  `Limite de tokens para la respuesta del modelo`  -----
        max_tokens: 500,

        //  -----  `Control de creatividad de la publicacion`  -----
        temperature: 0.7

    });


    /**  -----  `Texto generado para la publicacion`  ----- */
    const generatedText = completion?.choices?.[0]?.message?.content?.trim();

    //  -----  Retorna el texto generado o un mensaje de fallback si no se pudo generar una publicacion valida  -----
    return generatedText || 'No pude generar la publicacion en este momento.';

};



/**
 * ---------------------------------------------
 * -----  `handlePostError(error, res)`  -----
 * ---------------------------------------------
 * - Maneja errores del endpoint de publicacion.
 * @param {unknown} error - Error lanzado durante la generacion de la publicacion
 * @param {express.Response} res - Respuesta HTTP de Express
 * @returns {express.Response} - Respuesta HTTP con error formateado
 */

const handlePostError = (error, res) => {

    console.error('Error al generar la publicacion:', error);

    //  -----  Responde con error 500 si ocurre un error durante la publicacion  -----
    return res.status(500).json({
        error: 'Error al generar la publicacion.'
    });

};



/*
    *  ----------------------------------------------  *
    *  -----  Endpoint POST /api/generate-post  -----  *
    *  ----------------------------------------------  *
    */


/**
 * ---------------------------------------------------
 * -----  `handleGeneratePostRequest(req, res)`  -----
 * ---------------------------------------------------
 * - Maneja la solicitud de publicacion: valida, genera respuesta y maneja errores.
 * @async 
 * @param {express.Request} req - La solicitud HTTP de Express
 * @param {express.Response} res - La respuesta HTTP de Express
 * @returns {Promise<void>} - No retorna valor; solo envía la respuesta HTTP
 */

const handleGeneratePostRequest = async (req, res) => {

    /**  -----  `Contexto de negocio`  -----  */
    const data = getPostDataFromRequest(req);

    //  -----  Valida los datos de publicacion y responde con error si no son validos  -----
    if (!validatePostData(data, res))
        return;

    //  -----  Intenta generar la publicacion y responde con el resultado o con un error si ocurre un problema  -----
    try {

        /**  -----  `Construye los prompts de publicacion`  -----  */
        const prompts = buildPostPrompts(data);

        /**  -----  `Genera la publicacion usando OpenAI y responde con el resultado`  -----  */
        const generateText = await generatePost(prompts);

        //  -----  Responde con la publicacion generada por el modelo  -----
        res.status(200).json({
            generateText
        });

    }

    //  -----  Maneja errores durante la publicacion y responde con un error formateado  -----
    catch (error) {
        handlePostError(error, res);
    }

}


//*  -----  Endpoint POST /api/generate-post que maneja la solicitud de publicacion usando la funcion handleGeneratePostRequest  -----
app.post(`${base}/api/generate-post`, handleGeneratePostRequest);



/*
    *  ---------------------------------------------------------------  *
    *  -----  Inicia el servidor HTTP en el puerto especificado  -----  * 
    *  -----  y muestra un mensaje en consola                    -----  *
    *  ---------------------------------------------------------------  *
*/

app.listen(PORT, () => {
    console.log(`✅ Servidor escuchando en http://localhost:${PORT}${base} ✅`);
    
});
