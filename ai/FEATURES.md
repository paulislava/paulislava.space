# Features

## Порядок проектов в каталоге (2026-12-10)

Порядок карточек на `/projects` задаётся перетаскиванием в Strapi и сохраняется при фильтрации. [Настройка, порядок выпуска и ограничения](features/project-catalog-order.md).

## Production на Beget (2026-11-25)

Основные сайты и Docker-сервисы перенесены на отдельный VPS. S3 Beget копируется в RustFS на ПК ежедневно. Архивы всех баз основного PostgreSQL на ПК хранятся за два дня. [Рабочие маршруты, проверки и ограничения](features/beget-production-migration.md).

## Редирект для свободных поддоменов (2026-10-10)

Не настроенные отдельно поддомены `*.paulislava.space` на сервере перенаправляются кодом 301 на страницу заказа сайта и автоматизации. Для HTTPS установлен wildcard-сертификат.

Подробнее: [wildcard-subdomain-redirect.md](features/wildcard-subdomain-redirect.md)

## Единая форма заявок и support-bot (2026-10-10)

Кнопки «Обсудить проект» на главной и в шапке открывают общую модальную форму. Заявки и подробности отправляются на почту и в `@paulislava/support-bot`.

Подробнее: [homepage-lead-support-bot.md](features/homepage-lead-support-bot.md)

## RSS-лента (2026-06-29)

Три RSS 2.0 фида через Next.js Route Handlers:

- `/rss.xml` — объединённый (статьи + новости, лимит 50, сортировка по дате)
- `/rss/articles.xml` — только статьи (лимит 25)
- `/rss/news.xml` — только новости (лимит 25)

**Файлы:**
- `packages/web/src/lib/rss.ts` — хелпер `buildRssFeed(items, meta)`
- `packages/web/src/app/rss.xml/route.ts`
- `packages/web/src/app/rss/articles.xml/route.ts`
- `packages/web/src/app/rss/news.xml/route.ts`
- `packages/web/src/app/layout.tsx` — `metadata.alternates` для автодискавери

Кеш: `revalidate: 1800`. Спецсимволы через `<![CDATA[...]]>`.

## SEO, AI-видимость и Яндекс Метрика (2026-07-02)

Добавлены Метрика, цель формы, `llms.txt`, расширенный `robots.txt`, JSON-LD для ключевых страниц и файл подтверждения Яндекс Вебмастера.

Подробнее: [seo-ai-visibility-and-yandex-metrika.md](features/seo-ai-visibility-and-yandex-metrika.md)

## Похожие статьи, циклы и навигация (2026-07-03)

Структура для связанных статей и навигации по циклам.

**CMS:**
- Новый content type `article-series` (title, slug, description, articles oneToMany)
- В `article` schema: поля `relatedArticles` (manyToMany self), `series` (manyToOne → article-series), `orderInSeries` (integer)

**Web:**
- `packages/web/src/components/ui/RelatedArticles.tsx` — блок «Похожие статьи» (карточки)
- `packages/web/src/components/ui/SeriesNavigation.tsx` — блок цикла: список частей, prev/next кнопки
- `packages/web/src/app/series/page.tsx` — список всех циклов
- `packages/web/src/app/series/[slug]/page.tsx` — разводящая страница цикла
- `packages/web/src/lib/strapi.ts` — `getArticleExtras()`, `getAllArticleSeries()`, `getArticleSeriesBySlug()`
- `packages/web/src/graphql/articles.graphql` — обновлены запросы, добавлен `GetAllArticleSeries`

**Важно:** `gql/graphql.ts` нужно перегенерировать после деплоя CMS (`npm run generate` в `packages/web`). До этого момента `getArticleExtras` и `getAllArticleSeries` используют inline gql-запросы и возвращают пустые данные gracefully.

## Главная под `case-study first` (2026-07-04)

Главная страница усилена так, чтобы первым смысловым блоком после hero были кейсы, а не биографические секции.

**Что изменено:**
- `packages/web/src/app/page.tsx` — проекты и статьи подняты выше About/Experience/Skills.
- `packages/web/src/components/sections/Hero.tsx` — copy hero смещён в сторону инженерных кейсов и результата.
- `packages/web/src/components/sections/Projects.tsx` — секция переоформлена как блок ключевых кейсов с контекстом и ограничениями.
- `packages/web/src/components/sections/ArticlesNews.tsx` — секция переоформлена как экспертные разборы архитектурных и инженерных решений.

**Нетривиальные детали:**
- Структура главной теперь читаетcя как case-study first: сначала hero, затем кейсы, затем экспертные материалы, и только потом биографические секции.
- CTA в hero и секции проектов синхронизированы с языком кейсов.

Подробнее: [case-study-first-expert-seo.md](features/case-study-first-expert-seo.md)

## Кейсы как основной SEO/AI-слой, статьи как экспертный слой (2026-07-12)

Сайт усилен под поисковые системы и нейросети вокруг стратегии `case-study first`: проекты стали основным слоем доверия, а статьи начали поддерживать их как экспертные разборы.

**Что изменено:**
- `packages/web/src/lib/llms.ts` — вынесена динамическая генерация `llms.txt` и `llms-full.txt` из данных Strapi.
- `packages/web/src/app/llms.txt/route.ts`, `packages/web/src/app/llms-full.txt/route.ts` — добавлены компактный и расширенный AI-манифесты.
- `packages/web/src/app/projects/[slug]/page.tsx`, `packages/web/src/components/projects/ProjectCaseStudy.tsx` — страницы проектов превращены в полноценные кейсы с FAQ, контекстом, решением и технологическим блоком.
- `packages/web/src/app/articles/[slug]/page.tsx`, `packages/web/src/components/articles/RelatedProjects.tsx` — статьи получили блоки позиционирования и связанные проекты.
- `packages/web/src/lib/seo.ts`, `packages/web/src/app/layout.tsx` — усилены metadata и JSON-LD под инженерные кейсы и экспертные разборы.

**Нетривиальные детали:**
- `llms.txt` и `llms-full.txt` больше не статические: они собираются на базе актуальных проектов и статей.
- Пустые и пробельные `shortDescription` из CMS нормализуются, чтобы не ломать metadata, OG и кейсовые блоки.
- В статьях связанные проекты подбираются автоматически по пересечению тегов и технологий, чтобы поисковый и AI-контекст связывал материалы между собой.

Подробнее: [case-study-first-expert-seo.md](features/case-study-first-expert-seo.md)


## Masonry-раскладка сеток проектов и статей (2026-07-12)

Сетки карточек проектов и статей переведены с CSS Grid на CSS multi-column masonry (`columns-*` + `break-inside-avoid`), чтобы каждая карточка сохраняла собственную высоту вместо растягивания под самую высокую в строке.

**Файлы:**
- `packages/web/src/app/projects/ProjectsClient.tsx`, `packages/web/src/app/articles/ArticlesClient.tsx` — сетки страниц `/projects` и `/articles`
- `packages/web/src/components/sections/ArticlesNews.tsx` + `packages/web/src/components/ui/ArticleCard.tsx` — блок статей/новостей на главной
- `packages/web/src/components/articles/RelatedProjects.tsx` + `packages/web/src/components/ui/ProjectCard.tsx` — похожие проекты в статье
- `packages/web/src/components/ui/RelatedArticles.tsx` — похожие статьи

**Нетривиальные детали:**
- Решение без JS-зависимостей: чистый CSS `columns-*`, не вызывает layout shift/CLS при гидратации.
- В column-layout `gap` задаёт только зазор между колонками — вертикальный отступ между карточками одной колонки задан через `mb-*` на каждой карточке.
- `break-inside-avoid` на карточках не даёт им разрываться между колонками.
- Компромисс: карточки заполняют колонки сверху вниз по одной, а не построчно слева направо (особенность CSS multi-column masonry).

Подробнее: [дизайн](../docs/superpowers/specs/2026-07-12-masonry-grids-design.md), [план](../docs/superpowers/plans/2026-07-12-masonry-grids.md)

## SEO-исправления: canonical + og-default.png (2026-07-04)

**Проблемы:**
- `og-default.png` отсутствовал в `/public`, хотя был прописан в `layout.tsx` — OG image не отображался.
- Canonical URL не был задан в metadata.

**Что сделано:**
- `packages/web/src/app/layout.tsx` — добавлен `alternates.canonical: 'https://paulislava.space'`
- `packages/web/public/og-default.png` — сгенерирован (1200×630, тёмный фон, текст: имя + роли + URL)

## Skill добавления проектов в Strapi (2026-07-12)

Добавлен проектный skill `.claude/skills/add-strapi-project`, который фиксирует полный процесс добавления портфолио-проекта: исследование сайта, подготовку контента, выбор технологий и тегов, подбор или генерацию обложки, публикацию в Strapi, revalidate и финальную красивую ссылку на созданную сущность.

## Слайдер статей на главной (2026-07-12)

Блок статей/новостей на главной странице переведён с masonry-раскладки на слайдер по тому же паттерну, что и секция проектов.

**Файлы:**
- `packages/web/src/components/sections/ArticlesNews.tsx`

**Нетривиальные детали:**
- Используется уже подключённый `swiper` с модулем `A11y`, без новой зависимости.
- Сохранены табы `Статьи / Новости`, ссылка `Все статьи` и существующие `ArticleCard`.
- Слайдер повторяет UX проектов: full-width carousel strip, видимые соседние карточки, edge-gradient и стрелки назад/вперёд.
- При переключении таба Swiper сбрасывается к началу и обновляет состояние стрелок.

## CDN-обложки по умолчанию (2026-07-12)

Сгенерированы и загружены в Strapi/S3 CDN разные fallback-обложки для проектов, статей и новостей. Код использует CDN URL, а не локальные файлы.

**Файлы:**
- `packages/web/src/lib/default-covers.ts`
- `packages/web/src/components/ui/ArticleCard.tsx`
- `packages/web/src/components/ui/ProjectCard.tsx`
- `packages/web/src/components/ui/RelatedArticles.tsx`
- `packages/web/src/components/sections/Projects.tsx`
- `packages/web/src/app/articles/ArticlesClient.tsx`
- `packages/web/src/app/articles/[slug]/page.tsx`
- `packages/web/src/app/projects/ProjectsClient.tsx`
- `packages/web/src/app/projects/[slug]/page.tsx`
- `packages/web/src/app/news/[slug]/page.tsx`
- `packages/web/src/app/series/page.tsx`
- `packages/web/src/app/series/[slug]/page.tsx`
- `packages/web/src/lib/seo.ts`

**CDN:**
- Проекты: `https://cdn.paulislava.space/project_default_cover_f2a092e620.png`
- Статьи: `https://cdn.paulislava.space/article_default_cover_6b88526408.png`
- Новости: `https://cdn.paulislava.space/news_default_cover_e9289eb87f.png`

**Нетривиальные детали:**
- Fallback применяется в карточках, списках, сериях, detail hero, Open Graph metadata и JSON-LD.
- Для сущностей с реальной `cover` из CMS поведение не меняется: используется загруженная обложка.
- Для записей без `cover` больше нет пустых hero/градиентных заглушек.

## Проект «100 лет Уральскому Федеральному» (2026-10-02)

В Strapi опубликован кейс `urfu-100`: иммерсивный юбилейный портал, история 1920–2020 и интерактивная анимация каждого блока. Стек подтверждён по сайту: HTML, CSS, JavaScript, jQuery, GSAP, ScrollMagic. Добавлены тег Web и сгенерированная обложка (media 64). Публикация, связи, публичная страница и обновление кеша проверены.

**Материал:** `output/urfu-100/project-urfu-100-cover.png`.

### Уточнение (2026-10-02)
Проект `urfu-100` отмечен featured для главной. Краткому описанию в общем шаблоне страниц проектов задан `max-width: 50em` (`max-w-[50em]`); проверен diff.

## Уточнение блоков главной (2026-10-02)

В `Experience.tsx` из отображения блока «Где работал» исключены BEZNOMERA и Kursoved.Pro. В `Contact.tsx` убрана надпись «Контакт» над формой. Записи CMS сохранены. Проверены ESLint изменённых компонентов и diff.

## Sortable Entries (2026-10-02)

Установлен `strapi-plugin-sortable-entries` 1.4.0 в workspace CMS и включён в `packages/cms/config/plugins.ts`. Обновлён lockfile. Сборка Strapi и админки прошла. Для включения сортировки коллекции требуется integer-поле `sortOrder` и default sort по нему ASC; схема коллекций пока не изменена. Изменения локальные.

## Баннеры партнёрских сайтов (2026-10-02)

Встраиваемый JS-баннер, GIF/noscript, коллекция Strapi с генерацией HTML и GIF по настройкам, UTM и цель Метрики. Подробнее: [partner-footer-banners.md](features/partner-footer-banners.md).

## Лендинг для компаний по переходу с баннеров (2026-10-09)

Маршрут `/zakazat-sait-avtomatizaciyu` теперь открывает страницу с услугами, четырьмя проверенными кейсами из портфолио и переходом к действующей форме связи. Старый 307-редирект удалён; UTM-параметры остаются в адресе. Обложки кейсов берутся из Strapi, при её недоступности остаются текстовые карточки. Добавлены SEO-метаданные и запись в sitemap. CI/CD 37831105133 и публичный HTTP 200 проверены.

## Проектный скилл «Баннер для сайта» (2026-10-02)

[site-banner](../.agents/skills/site-banner/SKILL.md) запускается запросом «баннер для сайта <домен>»: изучает реальную палитру через встроенный браузер, переиспользует запись Strapi, публикует настройки с автоматическим GIF и выдаёт полный embedHtml. Маршрутизация закреплена в корневом AGENTS.md. Проверка quick_validate — успешна.

## Баннер «Время карьеры» (2026-10-06)

Опубликована запись hfj7e9ddrcv225dln1undjcg, bannerKey f5e6c08f-037c-466a-ac7f-aa3bb8ccd9e8 для времякарьеры.рф. Палитра изучена по публичным CSS: фон футера #21265E, белый текст, жёлтый бренд #FAF18A, мятный/голубой/золотой/светло-лиловый для услуг. Встроенный браузер недоступен; HTTPS-сертификат партнёра просрочен. CMS и публичная конфигурация 200; автогенерированный GIF89a 429776 байт.

## MDX-редактор для секции статьи (2026-10-06)

В CMS подключён опубликованный `@paulislava/strapi-mdx-editor@0.0.10` с `@paulislava/mdx-editor@0.1.15`. Существующая `MdxSection` получила поле `Content` с custom field `plugin::mdx.mdx` и `anchorId` для HTML-якоря. Имя `id` запрещено схемой Strapi, поэтому использовано `anchorId`. GraphQL-запрос, типы и вывод секции на сайте обновлены. Локальные сборки CMS и web, генерация типов и проверка GraphQL-схемы прошли.

## Прозрачные футерные баннеры (2026-10-06)

Убраны фон и рамка JS/GIF/нового embedHtml. Проверены прозрачность каждого кадра и чёрный текст; production и CI успешны. Настройки фона скрыты, скилл обновлён. Подробнее: [partner-footer-banners.md](features/partner-footer-banners.md).

## Печать баннеров от левого края (2026-10-06)

JS, GIF и embedHtml выравниваются влево без внутреннего padding. Начальная позиция текста постоянна при стирании и печати. Код «Времени карьеры» регенерирован; предпросмотр слева под АНО. CI 37383709271 success; production GIF прозрачен и начинается у x=2 (естественный боковой вынос глифа).

## Контент сайта «Водомер Урал» (2026-10-08)

В общей Strapi добавлен single type `api::vodomer-page.vodomer-page` для всех блоков одностраничного сайта vodomer-ural.ru: тексты, списки услуг, шаги, преимущества, FAQ, контакты и SEO-поля. Стартовая запись опубликована. Публичной роли разрешено только чтение опубликованной записи (`find`). Отдельная роль «Редактор Водомер Урал» ограничена созданием, чтением, обновлением и публикацией этого типа; редакторский пользователь пока не назначен. Схема, контроллер, сервис и маршрут находятся в `packages/cms/src/api/vodomer-page/`. CI/CD 37675683036 и публичный REST API проверены.

## Иммерсивный лендинг и заявка в два шага (2026-10-09)

Лендинг для компаний переработан по apple-design: реальные работы, ScrollMagic-сцены, модальная заявка с одним контактом и необязательными подробностями после отправки, облако технологий как на главной. Сборка, локальная доставка обоих писем, мобильный режим и production проверены. Подробнее: [business-landing.md](features/business-landing.md).

Облако в светлой теме теперь имеет тот же радиус и высоту, что на главной. После него добавлена видимая форма с одним полем «Контакт» и переходом к существующему окну успеха. На главной появились кнопка и пункт меню «Заказать разработку»; шапка лендинга открывает заявку кнопкой с иконкой. Первый экран показывает «Время карьеры» в центре, «100 лет УрФУ» слева и УМНОЦ справа. Исправленные скриншоты «Времени карьеры» опубликованы в CMS для лендинга и страницы проекта. CI/CD 37835913612, 37836402411, 37836886656 и 37837605067 завершились успешно.

## Проекты «Стартап как диплом» и «Ключевая ставка» (2026-10-09)

В production Strapi опубликованы проекты `skd-urfu` и `key-rate`: описания по реальным сайтам, тег Web и подтверждённые технологии. Для СКД создана иллюстративная обложка в серо-бирюзовой палитре; для «Ключевой ставки» использован исходный `snippet.png`. В справочник добавлен SvelteKit. Медиа: 69 и 70; documentId: `scjc0e407pmtnzfk3jvl9fw5` и `g48pdlozjlxtl8suhusm9kdi`. Обе записи не featured. Проверены publishedAt, связи, HTTP 200 публичных страниц и отображение в Chrome; кэш projects и обеих страниц обновлён. У ставканакарьеру.рф просрочен HTTPS-сертификат, исследование выполнено по доступной HTTP-версии; в карточке сохранён исходный HTTPS URL.

## Продающая страница 404 (2026-10-10)

На отсутствующем адресе теперь показывается оформленная в стиле портфолио страница с переходом к работам и видимой формой одного контакта. Форма использует общий двухшаговый сценарий заявки и существующую доставку по почте и в support-bot. Проверены сборка, адаптивный вид, ответ HTTP 404 и открытие модалки на production. Подробнее: [sales-404.md](features/sales-404.md).

## Водомер: вода и тепло (2026-10-13)

В Sections главной добавлена pricing-section (config + повторяемые price-card/price-row); hero получил category-label, акция — regularPrice и ссылку на тепло, service-item — редактируемое изображение. Публичный vodomer-page-render заполняет вложенные cards.rows и entries.image. Типы сгенерированы, сборка CMS и CI/CD 38296150509 успешны. Контент опубликован через Document Service с резервной копией /root/vodomer-content-backups. Полная документация и миграционный CLI: репозиторий vodomer, ai/features/water-heat-pricing.md и scripts/publish-water-heat.cjs.

## Карта Водомер Урал (2026-10-13)

Добавлен vodomer.map-section с config, адресом, координатами float, zoom и подписью ссылки; подключён в Sections и публичный populate. Hero получил eyebrowAnchor. Опубликован адрес Екатеринбург, ул. Мельникова, 3; CI 38303242135 успешен.

## Текстовая цена в прайсе Водомер Урал (2026-10-13)

Поле vodomer.price-row.price изменено с integer на string, типы сгенерированы. Текущие опубликованные числовые значения преобразованы в строки; редактор может вводить цену произвольным текстом. Pipeline 38423236971 завершился успешно.

## MDX-примечание к прайсу Водомер Урал (2026-10-13)

В компонент `vodomer.pricing-section` добавлено поле `mdx` типа `plugin::mdx.mdx`. Примечание о скидке 10% опубликовано в CMS под карточками прайса. Типы сгенерированы, сборка и CI/CD 38425139018 завершились успешно; публичный API и сайт проверены.

## Цели Метрики Водомер Урал (2026-10-23)

Добавлен компонент `vodomer.analytics` в single type главной: счётчик и цели телефона/email/карты/мобильного меню. Формы получили `openGoal` и `submitGoal`, публичный render заполняет analytics. Типы сгенерированы, CMS собрана, CI/CD 39946861136 успешен. Значения опубликованы через Document Service с резервными копиями в /root/vodomer-content-backups/analytics-20261023/backups.tgz. Детальная процедура и проверки: репозиторий vodomer, ai/features/metrika-goals.md.

## Микроразметка всех основных страниц (2026-10-23)

Добавлены графы страниц, списков, циклов, услуг и FAQ, хлебные крошки, безопасная сериализация JSON-LD и реальные даты обновления. Каталоги и их разметка учитывают одинаковые фильтры уже в исходном HTML. Проверены production-сборка, 12 тестов, 36 публичных адресов и внешние валидаторы.

Подробнее: [structured-data.md](features/structured-data.md).

## Почта форм Водомер Урал (2026-11-02)

[Получатель каждой формы](features/vodomer-form-recipients.md): поле email, подпись в редакторе, публикация и проверка.


## CMS на Windows-ПК через FRP (2026-11-17)

Strapi восстановлена из `E:\backup` в отдельной Windows-службе; WSL и Docker находятся на E, база — в основном PostgreSQL ПК. HTTPS опубликован через VPN-сервер и персональный FRP-мост. [Устройство и проверки](features/cms-windows-reserve.md).


## S3/CDN на ПК и административный MCP (2026-11-17)

Новое хранилище RustFS на E опубликовано через персональный FRP и HTTPS; подключены CMS и GitHub Variables/Secrets. MCP на Mac и ПК поддерживает загрузку, перезапись, чтение, удаление и управление bucket. [Размещение и проверки](features/s3-windows-reserve.md).

## Сайт на Windows-ПК через FRP (2026-11-17)

Next.js и `/proff/` работают отдельными службами ПК с публичным входом через VPN-сервер. Из кеша восстановлены изображения для 58 прежних URL; исходная база пользователей Proff и оригиналы старого S3 не найдены. [Устройство и проверки](features/web-windows-reserve.md).
