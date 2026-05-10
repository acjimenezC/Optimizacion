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