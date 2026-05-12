import os
from openai import OpenAI


class AIService:
    @staticmethod
    def generate_feedback(optimization_result: dict) -> str:
        api_key = os.getenv("OPENAI_API_KEY")

        if not api_key:
            return "No se encontró la variable de entorno OPENAI_API_KEY."

        try:
            client = OpenAI(api_key=api_key)

            prompt = f"""
            Analiza el siguiente resultado de optimización y proporciona
            una explicación clara y recomendaciones de negocio.

            Resultado:
            {optimization_result}

            Incluye:
            - Interpretación del resultado.
            - Recomendaciones.
            - Observaciones importantes.
            """

            response = client.responses.create(
                model="gpt-4.1-mini",
                input=prompt
            )

            return response.output_text.strip()

        except Exception as e:
            return f"Error generando feedback con IA: {str(e)}"
    
    @staticmethod
    def generate_sensitivity_feedback(sensitivity_data: dict) -> dict:
        """
        Genera análisis de sensibilidad con IA o feedback local si falla
        """
        api_key = os.getenv("OPENAI_API_KEY")

        if not api_key:
            return {
                "success": False,
                "error": "No se encontró la variable de entorno OPENAI_API_KEY",
                "feedback": None
            }

        try:
            client = OpenAI(api_key=api_key)

            prompt = f"""
            Eres un experto en optimización lineal y análisis de sensibilidad.
            Analiza los siguientes datos de sensibilidad de una solución de programación lineal
            y proporciona un análisis ejecutivo en español.

            DATOS DE SENSIBILIDAD:
            {sensitivity_data}

            Por favor:
            1. Identifica la restricción más limitante (mayor precio sombra)
            2. Explica qué variables no están en la solución óptima (costos reducidos)
            3. Proporciona 2-3 recomendaciones estratégicas
            4. Usa un lenguaje profesional pero accesible

            Sé conciso pero informativo. Máximo 3-4 párrafos.
            """

            response = client.messages.create(
                model="gpt-3.5-turbo",
                messages=[{"role": "user", "content": prompt}],
                max_tokens=500
            )

            return {
                "success": True,
                "error": None,
                "feedback": response.choices[0].message.content.strip()
            }

        except Exception as e:
            error_msg = str(e)
            # Verificar si es error de token/API
            if "rate_limit" in error_msg.lower() or "quota" in error_msg.lower():
                return {
                    "success": False,
                    "error": "No hay tokens disponibles en tu cuenta de OpenAI",
                    "feedback": None
                }
            elif "api_key" in error_msg.lower() or "unauthorized" in error_msg.lower():
                return {
                    "success": False,
                    "error": "Clave de API de OpenAI inválida o expirada",
                    "feedback": None
                }
            else:
                return {
                    "success": False,
                    "error": f"Error al conectar con OpenAI: {error_msg}",
                    "feedback": None
                }