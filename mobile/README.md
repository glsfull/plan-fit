# Мобильное приложение (React Native)

Каркас приложения для iOS и Android. Зависимости React Native намеренно не
установлены в репозитории и не собираются в CI: нативные проекты (`ios/`,
`android/`) создаются на шаге 5 дорожной карты командой

```bash
npx @react-native-community/cli init PlanFit --directory .
```

после чего исходники из `src/` подключаются к сгенерированному `index.js`.
