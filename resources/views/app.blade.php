<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" class="h-full bg-[#F1F7FF]">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="csrf-token" content="{{ csrf_token() }}">

        <title inertia>{{ config('app.name', 'SAPA SAMSAT Jawa Timur') }}</title>

        <link rel="icon" type="image/png" href="/mockup/branding/app-icon.png">

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx'])
        @inertiaHead
    </head>
    <body class="h-full font-sans antialiased text-[#102044] bg-[#F1F7FF] selection:bg-[#075BBB] selection:text-white">
        @inertia
    </body>
</html>
