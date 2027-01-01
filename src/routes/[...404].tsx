import { Meta, Title } from "@solidjs/meta";

export default function NotFound() {
  return (
    <main>
      <Title>Page not found | Gabriel Hidalgo</Title>
      <Meta name="robots" content="noindex" />
      <div class="sign lost">
        <div class="who">
          <h1>No stop here</h1>
          <p>This page doesn’t exist, or it has moved.</p>
          <p><a href="/">Go to the home page</a></p>
        </div>
      </div>
    </main>
  );
}
