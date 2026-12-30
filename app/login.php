<section class="staff-access">
  <figure class="shift-image">
    <img src="/media/cargo.webp" alt="A dispatcher scans a parcel before loading.">
    <figcaption>
      <span><?=icon('scan-line')?> Karachi · Dispatch</span>
      <time id="shift-clock"><?=date('H:i:s')?> PKT</time>
    </figcaption>
  </figure>
  <div class="access-content">
    <p class="kicker">Ravaan operations</p>
    <h1>Staff sign in</h1>
    <p>Record a parcel scan and see the tracking history update in this browser.</p>
    <div class="practice">
      <div><strong>Dispatch shift</strong>
      <span>ID <b id="access-id"><?=PRACTICE_ID?></b> · PIN <b id="access-pin"><?=PRACTICE_PIN?></b></span></div>
      <button type="button" id="fill-access">Fill in <?=icon('arrow-down')?></button>
    </div>
    <form method="post" action="/login" id="staff-access" autocomplete="off">
      <label for="staff-id">Staff ID</label>
      <div class="access-field"><?=icon('user-round')?><input id="staff-id" name="staffId" type="text" spellcheck="false" maxlength="16" placeholder="Enter staff ID" required></div>
      <label for="staff-pin">Shift PIN</label>
      <div class="access-field"><?=icon('shield-check')?><input id="staff-pin" name="pin" autocomplete="off" type="password" inputmode="numeric" pattern="[0-9]{4}" title="Use four digits" maxlength="4" placeholder="4 digits" required><button type="button" id="reveal-pin" aria-controls="staff-pin">Show</button></div>
      <p role="alert" id="access-error"></p>
      <button type="submit" class="cta">Sign in <?=icon('arrow-right')?></button>
    </form>
    <a class="text-link" href="/desk"><?=icon('layout-dashboard')?> View read-only dashboard</a>
  </div>
</section>
