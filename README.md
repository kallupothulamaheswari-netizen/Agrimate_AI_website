# Agrimate AI

A six-page farmer support website with weather, indicative market prices, crop finder, farm tools and a starter farming chatbot.

## Run
Open `index.html` in a modern browser. Weather forecasts use the Open-Meteo API and require an internet connection.

## Language and voice
Use the language selector in the top navigation to choose English, Telugu or Hindi. The selection is saved in the browser. Use the speaker icon beside each chatbot reply to hear that reply aloud. The page-wide Listen button has been removed. Voice availability and pronunciation depend on the voices installed in the user's browser/device; Chrome/Edge on Windows may require Telugu or Hindi speech voices to be installed in Windows language settings.

## Notes
- Market prices are demonstration values, not live official prices.
- Crop suggestions are rules-based educational guidance.
- The chatbot is a starter rules-based assistant, not a connected generative AI service.
- Profit and crop-growth outputs are estimates.


### Voice input in the chatbot
On the Assistant page, tap the microphone beside the message box and speak. Your words appear in the chat input; review them and press Send. Voice input uses the browser's Web Speech API and requires microphone permission. It follows the selected English, Telugu or Hindi language where supported by the browser.


### Multilingual chatbot
The Assistant page includes a chat-language selector with automatic language detection and many language choices. The chatbot translates the user's message to English for its built-in farming-topic matching, then translates its reply back to the detected or selected language. Translation requires an internet connection and uses Google's public web translation endpoint; it is not an official or guaranteed translation API. The chatbot itself remains a rule-based starter assistant, so it does not generate open-ended expert answers. Voice input follows the selected language where the browser supports it.
