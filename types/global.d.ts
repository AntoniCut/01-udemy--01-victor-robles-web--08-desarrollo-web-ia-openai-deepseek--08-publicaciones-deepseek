/*
    --------------------------------------------------
    -----  /global.d.ts  --  /types/global.d.ts  -----
    --------------------------------------------------
*/


/// <reference lib="dom" />
/// <reference lib="es2022" />


/**
 * -----------------------------------------------
 * -----  Tipos globales para la aplicación  -----
 * -----------------------------------------------
 */

declare global {


    /**
     * ----------------------------------------------------------------
     * -----  Tipos DOM extendidos para compatibilidad            -----
     * -----  (por si tu versión de lib.dom.d.ts no los incluye)  -----
     * ----------------------------------------------------------------
     */

    interface HTMLHeaderElement extends HTMLElement { }
    interface HTMLFooterElement extends HTMLElement { }
    interface HTMLMainElement extends HTMLElement { }
    interface HTMLNavElement extends HTMLElement { }
    interface HTMLSectionElement extends HTMLElement { }
    interface HTMLArticleElement extends HTMLElement { }
    interface HTMLAsideElement extends HTMLElement { }
    interface HTMLFigureElement extends HTMLElement { }
    interface HTMLFigcaptionElement extends HTMLElement { }


    /**  -----  `Cuerpo de la solicitud para la publicación`  ----- */
    type PublicacionRequest = {

        /**  `-----  Preferencias del usuario para generar la publicación  -----`  */
        userPreferences?: string

        /**  `-----  Indica si se debe generar una publicación aleatoria (sin preferencias del usuario)  -----`  */
        random?: boolean
    }


    /**  -----  `Respuesta de la publicación`  ----- */
    type PublicacionResponse = {

        /**  `-----  Texto generado por el modelo  -----`  */
        generateText?: string

        /**  `-----  Mensaje de error de la API  -----`  */
        error?: string
    }


    /**  -----  `Prompts construidos para el modelo de publicación`  ----- */
    type PublicacionPrompts = {

        /**  `-----  Prompt del sistema: define el rol del modelo  -----`  */
        promptSystem: string

        /**  `-----  Prompt del usuario: preferencias del usuario  -----`  */
        promptUser: string
    }

}


export { }
