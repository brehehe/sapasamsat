<?php

test('halaman utama mengarahkan ke login jika belum login', function () {
    $response = $this->get('/');

    $response->assertRedirect('/login');
});
