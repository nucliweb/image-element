# Best practices for images

Curated best practices for web images

> This repository focuses on Web Performance best practices for images. Performance optimization does not replace accessibility: attributes like `alt` are essential and are out of scope for this guide.

## Responsive images

### With media

We can use `media` to define a media query as a breakpoint to load a responsive image.

```html
<picture>
  <source srcset="image-ultrawide.jpg" media="(min-width: 1200px)">
  <source srcset="image-wide.jpg" media="(min-width: 600px)">
  <!-- The <img> tag is a fallback image (required in the <picture> tag) -->
  <img src="image.jpg" height="300" width="200" alt="Awesome image">
</picture>
```

> In the above code, the browser loads the `image.jpg` in mobile version, the `image-wide.jpg` in tablets resolutions or bigger, and the `image-ultrawide.jpg` will be loaded in screen resolutions bigger than 1200px.
> NOTE: Browser finds the first matching condition and ignores everything after. With `min-width` conditions we order the sources from the biggest breakpoint to the smallest, and with `max-width` conditions from the smallest to the biggest.

When the images have different aspect ratios, we can add the `width` and `height` attributes to each `<source>` tag, so the browser reserves the right space for the image that it loads.

```html
<picture>
  <source srcset="image-ultrawide.jpg" media="(min-width: 1200px)" height="600" width="1600">
  <source srcset="image-wide.jpg" media="(min-width: 600px)" height="600" width="1200">
  <!-- The <img> tag is a fallback image (required in the <picture> tag) -->
  <img src="image.jpg" height="300" width="200" alt="Awesome image">
</picture>
```

### With sizes

We can use `srcset` with width descriptors (`w`) to list the same image in different widths, and [`sizes`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLImageElement/sizes), that allows you to specify the layout width of the image for a list of media conditions.

```html
<img
  srcset="image-wide.jpg 600w,
          image-ultrawide.jpg 1200w"
  sizes="(min-width: 1200px) 1200px,
         (min-width: 600px) 600px,
         100vw"
  src="image.jpg" height="300" width="200" alt="Awesome image">
```

> In the above code, the browser uses the first media condition that matches in `sizes` to know the layout width of the image, and it picks from `srcset` the image that best fits that width and the pixel density of the screen. E.g. in a viewport of 800px the layout width is 600px, so a 1x screen loads the `image-wide.jpg` (600 / 600 = 1x) and a 2x screen loads the `image-ultrawide.jpg` (1200 / 600 = 2x). The `image.jpg` is the fallback for browsers that don't support `srcset`.

> NOTE: The last value in `sizes` has no media condition, it's the default value. Without the `sizes` attribute the browser assumes `100vw`, so it loads a bigger image than needed when the image doesn't fill the viewport. [RespImageLint](https://ausi.github.io/respimagelint/) checks the `sizes` values against the rendered page.

### With pixel density

When the image has a fixed layout width (e.g. a logo or an avatar), we can use `srcset` with density descriptors (`x`), and we don't need `sizes`.

```html
<img
  srcset="image-2x.jpg 2x"
  src="image.jpg" height="300" width="200" alt="Awesome image">
```

> In the above code, the browser loads the `image.jpg` in 1x screens and the `image-2x.jpg` in high-density screens. To look sharp in a 2x screen, an image with a layout width of 200px needs a source of 400px.

## Serve modern image formats

> Usually, the next-gen image formats like [`WebP`](https://developers.google.com/speed/webp), [`AVIF`](https://aomediacodec.github.io/av1-avif/) or [`JPEG XL`](https://jpeg.org/jpegxl/), can optimize image weight while maintaining good image quality.

> [`JPEG XL`](https://jpeg.org/jpegxl/) is one of the image formats with the best compression, but its support is not the same in all browsers. See [Can I use](https://caniuse.com/jpegxl) for the current support. Including it as the first `<source>` is safe: browsers that don't support it will simply fall through to the next format.

With the HTML tag `<picture>` we can specify the `type` in the `<source>` tag. The type is the image format, and we can use it to serve modern image formats. The browser will use the first image format that it supports.

```html
<picture>
  <source type="image/webp" srcset="image.webp">
  <!-- The <img> tag is a fallback image (required in the <picture> tag) -->
  <img src="image.jpg" height="300" width="200" alt="Awesome image">
</picture>
```

> In the above code, the browser loads the first image format that it can render. E.g. Internet Explorer 11 nor Safari 13 can't load the [WebP](https://developers.google.com/speed/webp) image format (a next-gen image format), so they will load the `JPEG` image.

```html
<picture>
  <!-- JPEG XL: browsers without support skip it -->
  <source type="image/jxl" srcset="image.jxl">
  <source type="image/avif" srcset="image.avif">
  <source type="image/webp" srcset="image.webp">
  <!-- The <img> tag is a fallback image (required in the <picture> tag) -->
  <img src="image.jpg" height="300" width="200" alt="Awesome image">
</picture>
```

> In the above code, we list modern image formats from "more optimized" to "less optimized". The browser will show the first image that it can load and render. Thanks to the `type` attribute, the browser skips the image formats that it doesn't support without downloading them.

### Choose the image format by content

The best image format depends on the content of the image.

- Photographs: `AVIF` or `WebP`, with a progressive `JPEG` as fallback.
- Icons, logos and illustrations with solid colors and clear shapes: [`SVG`](https://web.dev/learn/images/vector-images).
- Images that need transparency: `AVIF` or `WebP`, with a `PNG` as fallback.
- Animations: a video instead of an animated `GIF`. See [Replace animated GIFs with video for faster page loads](https://web.dev/articles/replace-gifs-with-videos).

```html
<video autoplay loop muted playsinline height="300" width="200">
  <source src="animation.webm" type="video/webm">
  <source src="animation.mp4" type="video/mp4">
</video>
```

> In the above code, the video behaves like an animated `GIF`: it plays automatically, in a loop, without sound and inline in mobile browsers.

## Serve responsive and modern image formats

We can combine both approaches to serve modern image formats and responsive images to load the best image on each device.

```html
<picture>
  <!-- JPEG XL: browsers without support skip it -->
  <source
    sizes="(min-width: 1200px) 1200px,
           (min-width: 600px) 600px,
           100vw"
    srcset="image-wide.jxl 600w,
            image-ultrawide.jxl 1200w"
    type="image/jxl">
  <source
    sizes="(min-width: 1200px) 1200px,
           (min-width: 600px) 600px,
           100vw"
    srcset="image-wide.avif 600w,
            image-ultrawide.avif 1200w"
    type="image/avif">
  <source
    sizes="(min-width: 1200px) 1200px,
           (min-width: 600px) 600px,
           100vw"
    srcset="image-wide.webp 600w,
            image-ultrawide.webp 1200w"
    type="image/webp">
  <source
    sizes="(min-width: 1200px) 1200px,
           (min-width: 600px) 600px,
           100vw"
    srcset="image-wide.jpg 600w,
            image-ultrawide.jpg 1200w"
    type="image/jpeg">
  <!-- The <img> tag is a fallback image (required in the <picture> tag) -->
  <img src="image.jpg" height="300" width="200" alt="Awesome image">
</picture>
```
> In the above code, we have a combination of all modern image formats and the sizes needed. This is an example, as every site or project needs different sizes.

## Improve the Web Performance

We can use several attributes to improve the Web Performance, aka **user experience**.

- [`width`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLImageElement/width) and [`height`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLImageElement/height) give the browser the aspect ratio of the image before it loads, so the browser reserves the space and avoids a layout shift ([CLS](https://web.dev/cls)). With the CSS rule `img { max-width: 100%; height: auto; }` the image is still responsive and keeps the aspect ratio.
- [`loading`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLImageElement/loading) provides a hint to the user agent on how to handle the loading of the image which is currently outside the window's visual viewport. We can set it to `eager` (default value) which tells the browser to load the image as soon as the `<img>` element is processed, or `lazy` that tells the user agent to hold off on loading the image until the browser estimates that it will be needed imminently.
- [`decoding`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLImageElement/decoding) represents a hint given to the browser on how it should decode the image. The values are `sync` to decode the image synchronously for atomic presentation with other content, `async` to decode the image asynchronously and reduce delay in presenting other content, and `auto` (default mode) which indicates no preference for the decoding mode. The browser decides what is best for the user.
- [`fetchpriority`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLImageElement/fetchPriority) represents a hint given to the browser on how it should prioritize the fetching of the image relative to other resources. The values are `high` to fetch the image at a high priority relative to other images, `low` to fetch the image at a low priority relative to other images, and `auto` (default mode) which indicates no preference for the fetch priority. The browser decides what is best for the user. By default images are initially `low`, until the browser has done layout and knows what images are in the viewport. These are then boosted to `high` priority. You can make this boost happen earlier for an important image (e.g. LCP image) you know has a high probability of being in the viewport by using `fetchpriority="high"`. Similarly you can deprioritize less important images that are technically in the viewport, but not viewable (e.g. second and third carousel images) by using `fetchpriority="low"`. Typically you would not need to use fetchpriority on off-screen images as the browser default (low until in viewport) is optimal there.

### Now we will use this attributes to improve the user experience of our images

```html
<picture>
  <!-- JPEG XL: browsers without support skip it -->
  <source
    sizes="(min-width: 1200px) 1200px,
           (min-width: 600px) 600px,
           100vw"
    srcset="image-wide.jxl 600w,
            image-ultrawide.jxl 1200w"
    type="image/jxl">
  <source
    sizes="(min-width: 1200px) 1200px,
           (min-width: 600px) 600px,
           100vw"
    srcset="image-wide.avif 600w,
            image-ultrawide.avif 1200w"
    type="image/avif">
  <source
    sizes="(min-width: 1200px) 1200px,
           (min-width: 600px) 600px,
           100vw"
    srcset="image-wide.webp 600w,
            image-ultrawide.webp 1200w"
    type="image/webp">
  <source
    sizes="(min-width: 1200px) 1200px,
           (min-width: 600px) 600px,
           100vw"
    srcset="image-wide.jpg 600w,
            image-ultrawide.jpg 1200w"
    type="image/jpeg">
  <!-- The <img> tag is a fallback image (required in the <picture> tag) -->
  <img
    loading="lazy"
    decoding="async"
    src="image.jpg"
    height="300"
    width="200"
    alt="Awesome image">
</picture>
```

> In the above code, we have a better code for all the images below the fold (outside the viewport) and the browser does not load these images (according to the [threshold](https://github.com/chromium/chromium/blob/c526be98f0cb73a9b433cb0f3b20b397bed5885b/third_party/blink/renderer/core/frame/settings.json5#L1129-L1161))

> NOTE: Don't use `loading="lazy"` for the images that are visible in the first viewport, because the browser delays the load and the user sees them later.

### Improve the image detected as [LCP](https://web.dev/lcp) element of the Core Web Vitals

The previous code covers the scenario for all images outside of the viewport. Usually, the [LCP](https://web.dev/lcp) metric refers to an image element, so we can iterate to improve it.

```html
<picture>
  <!-- JPEG XL: browsers without support skip it -->
  <source
    sizes="(min-width: 1200px) 1200px,
           (min-width: 600px) 600px,
           100vw"
    srcset="image-wide.jxl 600w,
            image-ultrawide.jxl 1200w"
    type="image/jxl">
  <source
    sizes="(min-width: 1200px) 1200px,
           (min-width: 600px) 600px,
           100vw"
    srcset="image-wide.avif 600w,
            image-ultrawide.avif 1200w"
    type="image/avif">
  <source
    sizes="(min-width: 1200px) 1200px,
           (min-width: 600px) 600px,
           100vw"
    srcset="image-wide.webp 600w,
            image-ultrawide.webp 1200w"
    type="image/webp">
  <source
    sizes="(min-width: 1200px) 1200px,
           (min-width: 600px) 600px,
           100vw"
    srcset="image-wide.jpg 600w,
            image-ultrawide.jpg 1200w"
    type="image/jpeg">
  <!-- The <img> tag is a fallback image (required in the <picture> tag) -->
  <img
    fetchpriority="high"
    src="image.jpg"
    height="300"
    width="200"
    alt="Awesome image">
</picture>
```

> In the above code, we removed the attribute `loading` because the default behavior is `eager`, so we don't need it, and we add the attribute `fetchpriority="high"` to indicate to the browser to load the image as soon as possible. We also removed the attribute `decoding`, because it doesn't make the image appear sooner: it only tells the browser if the rest of the content waits for the image to be decoded.

> By the way, we don't need to add these attributes to all `<source>` tags, only to `<img>` tags.

#### Preload the LCP image

`fetchpriority="high"` boosts the download priority, but only once the browser has parsed the `<img>` tag in the HTML. If the LCP image is discovered late (inside a component, a carousel, or injected via JavaScript), the browser may start downloading it too late.

A `<link rel="preload">` in the `<head>` solves this: it starts the download before the parser reaches the image.

```html
<!-- In the <head>: start the download as early as possible -->
<link rel="preload" as="image" href="image.jpg" fetchpriority="high">
```

If you use `srcset` with modern formats, the preload tag supports `imagesrcset` and `imagesizes` so the browser preloads exactly the resource it will use:

```html
<link
  rel="preload"
  as="image"
  imagesrcset="image-wide.avif 600w, image-ultrawide.avif 1200w"
  imagesizes="(min-width: 1200px) 1200px, (min-width: 600px) 600px, 100vw"
  type="image/avif"
  fetchpriority="high">
```

> In the above code, the `type` attribute makes the browsers that don't support `AVIF` skip the preload, and the `imagesizes` value is the same as the `sizes` value of the image.

> NOTE: The preload doesn't know which `<source>` the browser picks in the `<picture>` tag. A browser that picks another image format (e.g. `JPEG XL`) downloads two images, the preloaded one and the one from the `<picture>` tag. Preload the image format that most of your users load, or use a [CDN Image Service](#use-a-cdn-image-service) that serves the best image format from a single URL.

> The [preload demo](https://nucliweb.github.io/image-element/demos/preload-picture/) lists the images that the browser requests in four cases: the preload of `AVIF` and of `JPEG XL`, with and without the `type` attribute. The code of the demo is in the [`demos/preload-picture`](demos/preload-picture) folder.

> See [Optimize when the resource is discovered](https://web.dev/optimize-lcp/#optimize-when-the-resource-is-discovered) for more details.

## Use a CDN Image Service

We see that we need a lot of code to deliver the best user experience 🙈.

We can use a CDN Image Service like [Cloudinary](https://cloudinary.com/) to remove the part of code that references the image format, as these services serve the best image format supported by the browser.

The browser sends in the [HTTP Headers](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers) the [`accept`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Accept) header value to indicate which content types, expressed as [MIME types](https://developer.mozilla.org/en-US/docs/Web/HTTP/Basics_of_HTTP/MIME_types).

![Accept Header](images/accept.png)

> In the screenshot above we see that my current version browser supports `image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;`, so with a service of automatic image format, the service will send me an `avif` image format in response.

```html
<img
  sizes="(min-width: 1200px) 1200px,
         (min-width: 600px) 600px,
         100vw"
  srcset="
    https://res.cloudinary.com/nucliweb/image/upload/c_scale,f_auto,q_auto,w_600/v1010101010/demo/image.png 600w,
    https://res.cloudinary.com/nucliweb/image/upload/c_scale,f_auto,q_auto,w_1200/v1010101010/demo/image.png 1200w"
  src="https://res.cloudinary.com/nucliweb/image/upload/f_auto,q_auto/v1010101010/demo/image.png"
  loading="lazy"
  decoding="async"
  height="300"
  width="200"
  alt="Awesome image">
```

> Now we don't need to define the type because this is transparent to us, so we don't need the `<picture>` tag either. The service sends the best image format supported by the browser (`f_auto`) with the compression level that the service chooses for each image (`q_auto`). Notice that the image in the samples is an `PNG` image, yet the browser will load an `avif` image format.

## Check the image delivery

[Lighthouse](https://developer.chrome.com/docs/lighthouse/overview) and the Performance panel of Chrome DevTools have the insight [Improve image delivery](https://developer.chrome.com/docs/performance/insights/image-delivery), that lists the images with a download size bigger than needed and the estimated savings for each one. The insight only reports the images with estimated savings of 4 KiB or more.

The insight flags an image by its download size, and it recommends a fix for each of these four cases.

- Images bigger than the size rendered on the screen. We fix them with [responsive images](#responsive-images).
- Images with a low compression level. We fix them with tools like [Squoosh](https://squoosh.app/) or [ImageOptim](https://imageoptim.com/mac), or in the build process with [Sharp](https://github.com/lovell/sharp).
- Images in `JPEG` or `PNG` that can be smaller in a [modern image format](#serve-modern-image-formats).
- Animated `GIF` images that can be a [video](#choose-the-image-format-by-content).

```bash
cwebp -q 80 image.jpg -o image.webp
```

> In the above code, we use [`cwebp`](https://developers.google.com/speed/webp/docs/cwebp) to convert a `JPEG` image to `WebP` with a quality of 80.

<hr>

## Acknowledgement

- [Addy Osmani](https://github.com/addyosmani), for this [image](images/image-addy-osmani.jpg) and for all the tips that he is sharing with the community.

## Resources

- [Learn Images](https://web.dev/learn/images), the web.dev course about image formats, compression and responsive images.
- [Improve image delivery](https://developer.chrome.com/docs/performance/insights/image-delivery), the insight of Lighthouse and Chrome DevTools.
- [Using image CDNs](https://web.dev/articles/image-cdns).
