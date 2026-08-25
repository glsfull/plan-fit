const steps = [
  {
    title: '1. Загрузите фото комнаты',
    text: 'До трёх снимков в JPG или PNG и размеры помещения в метрах.',
  },
  {
    title: '2. Выберите стиль и бюджет',
    text: 'Минимализм, сканди, классика, лофт, модерн или прованс.',
  },
  {
    title: '3. Получите варианты дизайна',
    text: 'Визуализации с расстановкой мебели и отделочных материалов.',
  },
  {
    title: '4. Купите товары из подборки',
    text: 'Каждый товар на рендере ведёт на страницу товара в каталоге.',
  },
];

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Дизайн-планировщик интерьера',
  applicationCategory: 'DesignApplication',
  operatingSystem: 'Web, iOS, Android',
  inLanguage: 'ru-RU',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'RUB' },
};

export default function HomePage() {
  return (
    <main>
      <script
        type="application/ld+json"
        // Schema.org markup is required for indexing in Яндекс and Google.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <h1>Дизайн интерьера онлайн по фотографии вашей комнаты</h1>
      <p className="lead">
        Сервис подбирает мебель и отделочные материалы под размеры, стиль и бюджет вашего
        помещения, а затем показывает готовые варианты расстановки.
      </p>
      <ul className="steps">
        {steps.map((step) => (
          <li className="step" key={step.title}>
            <h2>{step.title}</h2>
            <p>{step.text}</p>
          </li>
        ))}
      </ul>
      <p className="status">
        Проект на этапе подготовки инфраструктуры. Загрузка фото и генерация дизайна появятся
        в следующих итерациях.
      </p>
    </main>
  );
}
