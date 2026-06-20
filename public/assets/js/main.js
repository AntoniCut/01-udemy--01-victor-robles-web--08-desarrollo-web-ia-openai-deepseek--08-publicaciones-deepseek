/*
    *  -----------------------------------------------------  *
    *  -----  /main.js  --  /public/assets/js/main.js  -----  *
    *  -----------------------------------------------------  *
*/


(() => {


    /** @type {string} -----  `Ruta base del proyecto`  ----- */
    const base = '/victor-robles-web/08-desarrollo-web-ia-openai-deepseek-javascript-nodejs/08-publicaciones-deepseek';


    //*  -----  Referencias al DOM  -----

    /** @type {HTMLTextAreaElement | null} - `área de texto para ingresar preferencias del usuario` */
    const $textarea = document.querySelector('.widget__textarea');

    /** @type {HTMLButtonElement | null} - `botón de inteligencia artificial` */
    const $btnIA = document.querySelector('.widget__button--ia');

    /** @type {HTMLButtonElement | null} - `botón de publicacion` */
    const $btnPublish = document.querySelector('.widget__button--publish');

    /** @type {HTMLSectionElement | null} - `contenedor de publicaciones` */
    const $widgetPosts = document.querySelector('.widget__posts');



    //*  -----  Funciones  -----


    /**
     * ---------------------------------------
     * -----  `getUserPreferences()`  -----
     * ---------------------------------------
     * - Obtiene y valida las preferencias del usuario desde el textarea.
     * @returns {PublicacionRequest | undefined} - Objeto con las preferencias del usuario, o `undefined` si hay un error.
     */

    const getUserPreferences = () => {

        /**  -----  `Preferencias ingresadas en el textarea`  ----- */
        const userPreferences = $textarea?.value.trim();

        //  -----  Validar que se hayan ingresado preferencias  -----
        if (!userPreferences) {
            alert('Por favor, ingresa tus preferencias antes de generar la publicación.');
            return;
        }

        /** @type {PublicacionRequest} */
        const publicacion = {
            userPreferences
        };

        //  -----  Retornar las preferencias del usuario para su uso en la función de generación  -----
        return publicacion;

    };



    /**
     * -------------------------------
     * -----  `fetchPost()`  -----
     * -------------------------------
     * @async
     * - Realiza la petición a la API de publicación y retorna el texto generado.
     * @param {string} userPreferences - `preferencias del usuario para generar la publicación`
     * @param {boolean} [random=false] - `true para generar una publicación aleatoria sin preferencias del usuario`
     * @returns {Promise<string>} - Texto generado para la publicación.
     * @throws {Error} - Lanza un error si la API falla o no devuelve una publicación válida.
     */

    const fetchPost = async (userPreferences, random = false) => {

        /**  -----  `Petición asincrónica a la API de publicación`  ----- */
        const response = await fetch(`${base}/api/generate-post`, {

            //  -----  Método HTTP POST para enviar los datos de publicación  -----
            method: 'POST',

            //  -----  Encabezados para indicar que el cuerpo de la solicitud es JSON  -----
            headers: {
                'Content-Type': 'application/json'
            },

            //  -----  Cuerpo de la solicitud con las preferencias del usuario y/o el flag aleatorio  -----
            body: JSON.stringify({
                userPreferences,
                random
            })

        });


        //  -----  Obtener datos de la respuesta de la API de publicación  -----

        /** @type {PublicacionResponse} */
        const data = await response.json();

        console.log('Respuesta de la API de publicación => ', data);


        //  -----  Validar respuesta de la API  -----
        if (!response.ok)
            throw new Error(data.error || 'Error desconocido al generar la publicación');


        //  -----  Extraer el texto generado de los datos de la respuesta  -----
        const { generateText } = data;

        //  -----  Validar que se haya recibido una publicación válida  -----
        if (!generateText) {
            throw new Error('La API no devolvió una publicación válida');
        }

        console.log('generateText => ', generateText);

        //  -----  Retornar el texto generado obtenido de la API  -----
        return generateText;

    };



    /**
     * ---------------------------------
     * -----  `generatePublish()`  -----
     * ---------------------------------
     * @async
     * - Genera una publicación basada en las preferencias del usuario utilizando la API de publicación.
     * - Muestra un mensaje "Generando..." con animación de puntos mientras se espera la respuesta.
     * @returns {Promise<void>} - No devuelve ningún valor, pero actualiza el textarea con el texto generado.
     * @throws {Error} - Lanza un error si ocurre algún problema durante la generación, como una respuesta no válida de la API o problemas de red.
     */

    const generatePublish = async () => {

        /** @type {PublicacionRequest | undefined}  - `Obtener las preferencias del usuario`  */
        const publicacion = getUserPreferences();

        //  -----  Si la validación falla, no continuar  -----
        if (!publicacion)
            return;

        //  -----  Extraer las preferencias del usuario  -----
        const { userPreferences = '' } = publicacion;


        //  -----  Intentar generar la publicación usando la API  -----
        try {

            //  -----  Mostrar "Generando..." en el textarea mientras se espera la respuesta  -----
            if ($textarea)
                $textarea.value = 'Generando.';

            /** @type {number} - `contador de puntos para la animación de "Generando..."` */
            let dots = 1;

            /** @type {ReturnType<typeof setInterval> | undefined} - `intervalo que actualiza los puntos del mensaje "Generando..."` */
            const typingInterval = setInterval(() => {

                //  -----  Ciclar entre 1, 2 y 3 puntos  -----
                dots = (dots % 3) + 1;

                //  -----  Actualizar el texto del textarea con los puntos correspondientes  -----
                if ($textarea)
                    $textarea.value = `Generando${'.'.repeat(dots)}`;

            }, 500);


            /**  -----  Generar la publicación usando la API de publicación  -----  */
            const generateText = await fetchPost(userPreferences);


            //  -----  Detener la animación de "Generando..."  -----
            clearInterval(typingInterval);


            //  -----  Mostrar el texto generado en el textarea  -----
            if ($textarea)
                $textarea.value = generateText;

        }

        //  -----  Manejo de errores  -----
        catch (error) {

            console.error('Error al generar la publicación:', error);
            alert('Ocurrió un error al generar la publicación. Por favor, intenta nuevamente.');

            //  -----  Limpiar el textarea si ocurre un error  -----
            if ($textarea)
                $textarea.value = '';

        }

    };



    /**
     * -----------------------------------------
     * -----  `generateRandomPublish()`  -----
     * -----------------------------------------
     * @async
     * - Genera una publicación aleatoria (sin preferencias del usuario) utilizando la API de publicación.
     * - Conserva el contenido actual del textarea y añade la nueva publicación al final.
     * - Muestra un mensaje "Generando..." con animación de puntos mientras se espera la respuesta.
     * @returns {Promise<void>} - No devuelve ningún valor, pero concatena el texto generado al final del textarea.
     * @throws {Error} - Lanza un error si ocurre algún problema durante la generación.
     */

    const generateRandomPublish = async () => {

        if (!$textarea)
            return;

        /** @type {string} - `contenido actual del textarea que se debe conservar` */
        const currentContent = $textarea.value.trim();

        //  -----  Intentar generar la publicación aleatoria usando la API  -----
        try {

            /** @type {number} - `contador de puntos para la animación de "Generando..."` */
            let dots = 1;

            /** @type {ReturnType<typeof setInterval> | undefined} - `intervalo que actualiza los puntos del mensaje "Generando..."` */
            const typingInterval = setInterval(() => {

                //  -----  Ciclar entre 1, 2 y 3 puntos  -----
                dots = (dots % 3) + 1;

                //  -----  Actualizar el textarea conservando el contenido previo y añadiendo "Generando..."  -----
                $textarea.value = currentContent
                    ? `${currentContent}\n\nGenerando${'.'.repeat(dots)}`
                    : `Generando${'.'.repeat(dots)}`;

            }, 500);


            /**  -----  Generar la publicación aleatoria usando la API de publicación  -----  */
            const generateText = await fetchPost('', true);


            //  -----  Detener la animación de "Generando..."  -----
            clearInterval(typingInterval);


            //  -----  Concatenar el texto generado al final del contenido previo  -----
            $textarea.value = currentContent
                ? `${currentContent}\n\n${generateText}`
                : generateText;

        }

        //  -----  Manejo de errores  -----
        catch (error) {

            console.error('Error al generar la publicación aleatoria:', error);
            alert('Ocurrió un error al generar la publicación aleatoria. Por favor, intenta nuevamente.');

            //  -----  Restaurar el contenido previo del textarea si ocurre un error  -----
            $textarea.value = currentContent;

        }

    };



    /**
     * ---------------------------------
     * -----  `appendPublish()`  -----
     * ---------------------------------
     * - Agrega la publicación generada a la sección de publicaciones.
     * - Valida que el área de texto no esté vacía antes de proceder.
     */

    const appendPublish = () => {

        if (!$textarea)
            return;

        /**  -----  `Texto de la publicación a publicar`  ----- */
        const postText = $textarea.value.trim();

        //  -----  Validar que haya texto para publicar  -----
        if (!postText) {
            alert('No hay texto generado para publicar.');
            return;
        }

        /** @type {HTMLArticleElement} - `artículo de la publicación` */
        const postArticle = document.createElement('article');

        //  -----  Agregar clases CSS para la publicación  -----
        postArticle.classList.add('widget__post');

        //  -----  Establecer el contenido de la publicación  -----
        postArticle.textContent = postText;

        //  -----  Agregar la publicación al contenedor de publicaciones  -----
        $widgetPosts?.prepend(postArticle);

        //  -----  Vaciar el textarea después de publicar  -----
        $textarea.value = '';

    };



    /*
        ---------------------
        -----  EVENTOS  -----
        ---------------------
    */


    //  -----  Agregar evento click al botón de inteligencia artificial  -----
    //  -----  Genera una publicación aleatoria y la añade al final del textarea  -----
    $btnIA?.addEventListener('click', generateRandomPublish);


    //  -----  Agregar evento keydown al textarea para detectar Enter  -----
    $textarea?.addEventListener('keydown', (event) => {

        //  -----  Si se presiona Enter (sin Shift), generar la publicación  -----
        if (event.key === 'Enter' && !event.shiftKey) {

            event.preventDefault();

            //  -----  Generar la publicación al presionar Enter  -----
            generatePublish();

        }

    });


    //  -----  Agregar evento click al botón de publicación  -----
    $btnPublish?.addEventListener('click', appendPublish);



})();
