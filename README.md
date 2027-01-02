# Arpita Rimal | Portfolio

My personal portfolio, made for the Internet and Intranet course at Khwopa College of Engineering.

**Live site:** https://rimalarpita.com.np

## What's on it

- **About me**, with my interests: reading, music, writing and watching series
- **Education**
- **Skills**: choose one to see which projects used it
- **Projects**: filter them and open one for its details, plus my latest GitHub repositories
- **Beyond study**: event hosting and communities
- **Contact**: my links, my resume and a form for any queries

## Built with

HTML, CSS and plain JavaScript, with no framework. It is hosted on GitHub Pages.

## How it uses AJAX

The page never reloads. JavaScript requests each part only when it is needed:

| What | How |
|---|---|
| Each section, as you scroll to it | `fetch()` GET, HTML files in `pages/` |
| Skills | `XMLHttpRequest` GET, `data/skills.json` |
| Projects | `fetch()` GET, `data/projects.json` |
| Latest repositories | `fetch()` GET, GitHub REST API |
| Query form | `fetch()` POST, sent to my email through FormSubmit |

To watch it happen, open the browser's developer tools (F12), choose **Network** and **Fetch/XHR**, then scroll down the page.

## Files

```
index.html    First screen, menu and empty sections
pages/        Content of each section
data/         Skills and projects as JSON
js/main.js    All the JavaScript
css/style.css Colours and layout
img/          Photos and icon
files/        Resume
```

## Run it locally

AJAX does not work when `index.html` is opened by double-clicking, so use a local server:

```
git clone https://github.com/arpitahere01/portfolio.git
cd portfolio
python -m http.server 8000
```

Then open http://localhost:8000. The Live Server extension in VS Code also works.

## Contact

[rimalarpita19@gmail.com](mailto:rimalarpita19@gmail.com) | [LinkedIn](https://www.linkedin.com/in/arpita-rimal-024bb333a) | [GitHub](https://github.com/arpitahere01)
